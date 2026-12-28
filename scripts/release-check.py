from pathlib import Path
from playwright.sync_api import sync_playwright
import json


root = Path.cwd()
Path("test-results").mkdir(exist_ok=True)
stores = json.loads(Path("data/stores.json").read_text(encoding="utf-8"))["stores"]
assert len(stores) == len({s["id"] for s in stores}) == 100
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    for name, url, width in [
        ("portable", (root / "Return-Window.html").as_uri(), 1040),
        ("mobile", (root / "Return-Window.html").as_uri(), 390),
        ("desktop", "http://127.0.0.1:8080/", 1080),
    ]:
        errors = []
        network = []
        page = browser.new_page(viewport={"width": width, "height": 840}, color_scheme="light", device_scale_factor=1.5)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda req: network.append(req.url) if req.url.startswith("http") else None)
        page.set_default_timeout(5000)
        page.goto(url)
        page.locator("#items > li").first.wait_for(state="attached")
        if name == "portable":
            page.screenshot(path="test-results/start.png")
        for store in stores:
            field = page.locator("#store-search")
            field.fill("")
            field.fill(store["store"])
            button = page.locator('#store-results button[data-store="'+store["id"]+'"]')
            assert "policy link only" not in button.inner_text()
            button.click()
            assert field.input_value() == store["store"]
        page.goto("about:blank")
        page.goto(url+"#sample")
        card = page.locator("#results .card").first
        print(name, page.locator("#form-errors").text_content(),errors,flush=True)
        card.wait_for()
        print(card.inner_text()[:600])
        assert "Eligible" in card.inner_text() and "Needs confirmation" in card.inner_text()
        assert "Apr 30, 2026" in card.inner_text()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        card.screenshot(path="test-results/"+name+".png")
        with page.expect_download() as download:
            card.locator("button.export").first.click()
        assert "20260430" in download.value.path().read_text(encoding="utf-8")
        if name != "desktop":
            assert not network, network
        else:
            page.locator("#open-profile").click()
            page.get_by_role("button",name="Create a profile",exact=True).click()
            page.get_by_role("button",name="Female",exact=True).click()
            page.get_by_role("group",name="Hairstyle",exact=True).screenshot(path="test-results/avatars.png")
        assert not errors, errors
        page.close()
        print(name, "100 stores, sample and calendar passed.")
    browser.close()

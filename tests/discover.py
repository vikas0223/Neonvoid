# Optional browser smoke test against an already running local preview.
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=sys.argv[1] if len(sys.argv)>1 else 'chrome')
    page = browser.new_page(reduced_motion='reduce')
    page.goto('http://127.0.0.1:4173/')
    page.get_by_text('Skip Intro',exact=True).first.click()
    search = page.locator('input[placeholder^="Search"]').first
    search.press_sequentially('Splashkabona',delay=0)
    page.wait_for_function("new URLSearchParams(location.search).get('q') === 'Splashkabona'")
    assert search.input_value() == 'Splashkabona'
    page.locator('a[href*="open-m03"]:visible').first.click()
    page.locator('main').get_by_text('Ambient Techno x Dance House Rhythms',exact=True).first.wait_for()
    page.get_by_text('Add to Wantlist',exact=True).first.click()
    page.locator('main button[aria-pressed="true"]').filter(has_text="Add to Wantlist").first.wait_for()
    page.reload()
    page.locator('main button[aria-pressed="true"]').filter(has_text="Add to Wantlist").first.wait_for()
    print('PASS discover, detail and local storage')
    browser.close()

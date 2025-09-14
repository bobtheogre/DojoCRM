import re
from playwright.sync_api import sync_playwright, Page, expect

def run_verification(page: Page):
    """
    This script verifies that a user can add and then delete a student from the dashboard.
    """
    # 1. Arrange: Go to the login page.
    page.goto("http://localhost:5173/login")

    # Log in
    page.get_by_placeholder("Enter your email").fill("test@example.com")
    page.get_by_placeholder("Enter your password").fill("password123")
    page.get_by_role("button", name="Sign In", exact=True).click()

    # Wait for navigation to the dashboard
    expect(page).to_have_url(re.compile(r'\/dashboard$'), timeout=10000)
    print("Successfully logged in and navigated to dashboard.")

    # 2. Act: Navigate to the students tab
    page.get_by_role("button", name="Students").click()
    print("Navigated to students tab.")

    # 3. Act: Add a new student to ensure one exists
    page.get_by_role("button", name="+ Add Student").click()

    # Fill out the form
    unique_name = f"DeletableStudent{page.evaluate('() => Date.now()')}"
    student_email = f"{unique_name.lower()}@example.com"

    form = page.locator('form:has-text("Add New Student")')
    form.get_by_label("First Name").fill(unique_name)
    form.get_by_label("Last Name").fill("ToDelete")
    form.get_by_label("Email").fill(student_email)
    form.get_by_label("Date of Birth").fill("2005-05-05")

    # Click the submit button inside the form
    form.get_by_role("button", name="Add Student").click()
    print(f"Added a new student: {unique_name}")

    # The modal should close. Wait for the new student to appear in the list.
    student_card = page.locator(f'div:has-text("{unique_name}")').locator('xpath=./ancestor::div[contains(@class, "bg-white/5")]').first
    expect(student_card).to_be_visible()
    print("Found the new student card.")

    # Click the delete button on that card.
    delete_button = student_card.get_by_role("button", name="Delete")

    # Set up a handler for the confirmation dialog
    page.once("dialog", lambda dialog: dialog.accept())

    delete_button.click()
    print("Clicked delete button and accepted confirmation.")

    # 4. Assert: The student card should no longer be visible.
    expect(student_card).not_to_be_visible()
    print("Student card is no longer visible.")

    # 5. Screenshot: Capture the final result for visual verification.
    page.screenshot(path="jules-scratch/verification/delete_student_verification.png")
    print("Screenshot taken.")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    try:
        run_verification(page)
    except Exception as e:
        print(f"Verification script failed: {e}")
        page.screenshot(path="jules-scratch/verification/error.png")
        raise
    finally:
        browser.close()

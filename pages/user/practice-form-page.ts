import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "@pages/base-page";

export type StudentRegistrationData = {
  firstName: string;
  lastName: string;
  email: string;
  gender: "Male" | "Female" | "Other";
  mobile?: string;
  dateOfBirth: string;
  subject: string;
  hobby: "Sports" | "Reading" | "Music";
  picturePath: string;
  address: string;
  state: string;
  city: string;
};

const MONTHS: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
};

export class PracticeFormUserPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  getButtonByText = (text: string) => this.page.getByRole("button", { name: text });

  getTextboxByName = (name: string) => this.page.getByRole("textbox", { name });

  getRadioByName = (name: string) => this.page.getByRole("radio", { name, exact: true });

  getCheckboxByName = (name: string) => this.page.getByRole("checkbox", { name, exact: true });

  getLocatorById = (id: string) => this.page.locator(`#${id}`);

  firstNameInput = this.getTextboxByName("First Name");
  lastNameInput = this.getTextboxByName("Last Name");
  emailInput = this.getTextboxByName("name@example.com");
  mobileNumberInput = this.getTextboxByName("Mobile Number");
  currentAddressInput = this.getTextboxByName("Current Address");
  submitButton = this.getButtonByText("Submit");

  dateOfBirthInput = this.getLocatorById("dateOfBirthInput");
  subjectsInput = this.getLocatorById("subjectsInput");
  stateDropdown = this.getLocatorById("state");
  cityDropdown = this.getLocatorById("city");
  pictureInput = this.getLocatorById("uploadPicture");
  userForm = this.getLocatorById("userForm");
  submissionModalTitle = this.getLocatorById("example-modal-sizes-title-lg");

  async navigateToPracticeForm() {
    const formUrl = process.env.USER_BASE_URL;
    if (!formUrl) {
      throw new Error("USER_BASE_URL is not set");
    }
    await this.navigateTo(formUrl);
    await expect(this.page.getByRole("heading", { name: "Student Registration Form" })).toBeVisible();
  }

  async fillStudentRegistrationForm(data: StudentRegistrationData, includeMobile: boolean) {
    await this.navigateToPracticeForm();
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.getRadioByName(data.gender).check();

    if (includeMobile) {
      if (!data.mobile) {
        throw new Error("Mobile number is required for this flow");
      }
      await this.mobileNumberInput.fill(data.mobile);
    }

    await this.selectDateOfBirth(data.dateOfBirth);
    await this.selectSubject(data.subject);
    await this.getCheckboxByName(data.hobby).check();
    await this.pictureInput.setInputFiles(data.picturePath);
    await this.currentAddressInput.fill(data.address);
    await this.selectDropdownOption(this.stateDropdown, data.state);
    await this.selectDropdownOption(this.cityDropdown, data.city);
  }

  async submitForm() {
    await this.hideFixedFooter();
    await this.submitButton.scrollIntoViewIfNeeded();
    await this.submitButton.click();
  }

  async submitStudentRegistration(data: StudentRegistrationData) {
    await this.fillStudentRegistrationForm(data, true);
    await this.submitForm();
  }

  async submitStudentRegistrationWithoutMobile(data: StudentRegistrationData) {
    await this.fillStudentRegistrationForm(data, false);
    await this.submitForm();
  }

  async assertFormSubmittedSuccessfully(data: StudentRegistrationData) {
    await expect(this.submissionModalTitle).toBeVisible();
    await expect(this.submissionModalTitle).toHaveText("Thanks for submitting the form");
    await expect(this.submittedValue("Student Name")).toHaveText(`${data.firstName} ${data.lastName}`);
    await expect(this.submittedValue("Student Email")).toHaveText(data.email);
    await expect(this.submittedValue("Gender")).toHaveText(data.gender);
    await expect(this.submittedValue("Mobile")).toHaveText(data.mobile ?? "");
    await expect(this.submittedValue("Date of Birth")).toHaveText(this.toModalDate(data.dateOfBirth));
    await expect(this.submittedValue("Subjects")).toHaveText(data.subject);
    await expect(this.submittedValue("Hobbies")).toHaveText(data.hobby);
    await expect(this.submittedValue("Picture")).toHaveText(this.fileName(data.picturePath));
    await expect(this.submittedValue("Address")).toHaveText(data.address);
    await expect(this.submittedValue("State and City")).toHaveText(`${data.state} ${data.city}`);
  }

  async assertMobileNumberRequiredError() {
    await expect(this.userForm).toHaveClass(/was-validated/);
    await expect(this.mobileNumberInput).toHaveCSS("border-color", "rgb(220, 53, 69)");
    await expect(this.submissionModalTitle).toBeHidden();
    await expect(this.mobileNumberInput).toHaveJSProperty("validity.valueMissing", true);
  }

  private submittedValue(label: string) {
    return this.page
      .locator(".modal-body tbody tr")
      .filter({ has: this.page.locator("td", { hasText: new RegExp(`^${label}$`) }) })
      .locator("td")
      .nth(1);
  }

  private async selectDateOfBirth(dateOfBirth: string) {
    await this.dateOfBirthInput.click();
    await this.dateOfBirthInput.press("Control+A");
    await this.dateOfBirthInput.fill(dateOfBirth);
    await this.dateOfBirthInput.press("Enter");
  }

  private async selectSubject(subject: string) {
    await this.subjectsInput.click();
    await this.subjectsInput.pressSequentially(subject);
    await this.page.getByRole("option", { name: subject, exact: true }).click();
  }

  private async selectDropdownOption(dropdown: Locator, option: string) {
    await this.hideFixedFooter();
    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.locator("input").click();
    const optionItem = this.page.getByRole("option", { name: option, exact: true });
    if (!(await optionItem.isVisible())) {
      await dropdown.locator("input").press("ArrowDown");
    }
    await optionItem.click();
  }

  private async hideFixedFooter() {
    await this.page.locator("footer").evaluateAll((elements) => {
      for (const element of elements) {
        (element as HTMLElement).style.display = "none";
      }
    });
  }

  private toModalDate(dateOfBirth: string) {
    const [day, month, year] = dateOfBirth.split(" ");
    const monthName = MONTHS[month];
    if (!day || !monthName || !year) {
      throw new Error(`Date of birth must use the form "15 Jan 1990". Received: ${dateOfBirth}`);
    }
    return `${Number(day)} ${monthName},${year}`;
  }

  private fileName(filePath: string) {
    return filePath.split(/[/\\]/).pop() ?? filePath;
  }
}

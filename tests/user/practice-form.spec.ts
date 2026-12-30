import path from "path";
import test from "fixtures/fixtures";
import { StudentRegistrationData } from "@pages/user/practice-form-page";

const student: StudentRegistrationData = {
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  gender: "Male",
  mobile: "1234567890",
  dateOfBirth: "26 Sep 2000",
  subject: "Maths",
  hobby: "Sports",
  picturePath: path.join(process.cwd(), "test-data", "sample-picture.png"),
  address: "123 Test Street",
  state: "NCR",
  city: "Delhi",
};

test.describe("User - Practice Form", { tag: "@user-practice-form" }, () => {
  test(
    "[TC-USER-PRACTICE-FORM-001] Verify the student registration form can be submitted when all information is provided",
    { tag: "@smoke" },
    async ({ pages }) => {
      await pages.practiceFormUserPage.submitStudentRegistration(student);
      await pages.practiceFormUserPage.assertFormSubmittedSuccessfully(student);
    }
  );

  test(
    "[TC-USER-PRACTICE-FORM-002] Verify the student registration form shows an error when the mobile number is left empty",
    { tag: "@regression" },
    async ({ pages }) => {
      await pages.practiceFormUserPage.submitStudentRegistrationWithoutMobile(student);
      await pages.practiceFormUserPage.assertMobileNumberRequiredError();
    }
  );
});

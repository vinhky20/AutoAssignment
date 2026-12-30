import { test as base } from "@playwright/test";
import { BasePage } from "@pages/base-page";
import { PracticeFormUserPage } from "@pages/user/practice-form-page";

type epPages = {
  basePage: BasePage;
  practiceFormUserPage: PracticeFormUserPage;
};

const test = base.extend<{
  pages: epPages;
}>({
  pages: async ({ page }, use) => {
    const pages: epPages = {
      basePage: new BasePage(page),
      practiceFormUserPage: new PracticeFormUserPage(page),
    };
    await use(pages);
  },
});

export default test;
export const expect = test.expect;

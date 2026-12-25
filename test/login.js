const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");
const chrome = require("selenium-webdriver/chrome");

describe("CURA Healthcare-Login", function () {
    let driver;

    before(async function () {
        let options = new chrome.Options();

        options.addArguments("--disable-features=PasswordLeakDetection");

        options.setUserPreferences({
            "credentials_enable_service": false,
            "profile.password_manager_enabled": false,
            "profile.password_manager_leak_detection": false
        });

        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(options)
            .build();
    });

    beforeEach(async function () {
        await driver.get("https://katalon-demo-cura.herokuapp.com/profile.php#login");
    });

    afterEach(async function () {
        console.log("Selesai menjalankan: " + this.currentTest.title);
        await driver.manage().deleteAllCookies();
    });

    after(async function () {
        await driver.quit();
    });

    it("Should login successfully with valid account", async function () {
        let usernameInput = await driver.findElement(By.id("txt-username"));
        let passwordInput = await driver.findElement(By.id("txt-password"));
        let loginButton = await driver.findElement(By.id("btn-login"));

        await usernameInput.sendKeys("John Doe");
        await passwordInput.sendKeys("ThisIsNotAPassword");
        await loginButton.click();

        //assert
        let facility = await driver.wait(
            until.elementLocated(By.id("combo_facility")),
            10000
        );
        await driver.wait(until.elementIsVisible(facility), 10000);

        assert.strictEqual(
            await facility.isDisplayed(),
            true
        );

        //assert
        let selectedFacility = await facility.getAttribute("value");
        assert.strictEqual(selectedFacility, "Tokyo CURA Healthcare Center");
    });

    it("Should show error message with wrong password", async function () {
        let usernameInput = await driver.findElement(By.id("txt-username"));
        let passwordInput = await driver.findElement(By.id("txt-password"));
        let loginButton = await driver.findElement(By.id("btn-login"));

        await usernameInput.sendKeys("John Doe");
        await passwordInput.sendKeys("salah123");
        await loginButton.click();

        // Assert 1: pesan error tampil
        let errorMessage = await driver.wait(
            until.elementLocated(By.css("p.text-danger")),
            10000
        );
        assert.strictEqual(
            await errorMessage.isDisplayed(),
            true
        );

        // Assert 2: isi pesan error
        assert.strictEqual(
            await errorMessage.getText(),
            "Login failed! Please ensure the username and password are valid."
        );
    });
});
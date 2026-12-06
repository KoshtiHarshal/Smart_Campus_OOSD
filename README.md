# Smart Campus Management System: An Object-Oriented Approach

Interactive companion website for my poster (AMTICS, UTU). It shows how **inheritance** and **polymorphism** keep a campus application reusable, extensible and maintainable.

Koshti Harshal (202303103510351)

**Live site:** `https://<your-github-username>.github.io/<repo-name>/`

## What is on the site

| Section | What you can do |
| --- | --- |
| Hero | Pick the real subclass behind a `Fee` variable and watch `calculateAmount()` run a different method |
| Ideas | Inheritance, polymorphism, encapsulation and abstraction, in plain words with a short Java example |
| Class explorer | Browse the user, fee and notification hierarchies; inherited and overridden members are marked |
| Roles | Switch between Student, Faculty and Admin; each returns its own `getDashboard()` |
| Fee payment | Step through the poster's seven-step payment flow and pick Email, SMS or App notifications |
| Layers | Presentation, business logic and data layers |
| Tests | Run 24 checks in the browser, then add a new `ExamFee` type and re-run: no existing class changes |

## Repository layout

```
index.html
css/style.css
js/model.js                  domain model (browser and Node)
js/app.js                    page behaviour
assets/poster.pdf            poster with the GitHub QR code
src/main/java/campus/        plain Java version of the same design
```

## Run locally

The site is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Run the Java version (JDK 17 or newer):

```bash
javac -d out src/main/java/campus/*.java
java -cp out campus.Main
```

## Publish with GitHub Pages

1. Push this folder to a new GitHub repository.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After a minute the site is live at the address above.

## Notes

- Light theme only, cyan palette. Animations switch off automatically for visitors who prefer reduced motion.
- Fee rates are illustrative and are not real university fees.
- The page loads two fonts from Google Fonts; it falls back to system fonts offline.
- The payment walkthrough follows the poster's order, so the fee status changes to Paid in the last step, after the receipt and notification.

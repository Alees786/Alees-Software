# Alees Software website

## Put it online (GitHub Pages, free)
1. Create an account at github.com.
2. New repository, for example `alees-software`. Choose **Public**.
3. On the repository page: **Add file > Upload files**. Unzip this package and drag in everything inside the folder
   (index.html, product.html, admin.html, data.js, the assets folder). Commit.
4. **Settings > Pages > Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder `/ (root)`. Save.
5. After a few minutes your site is at `https://YOURNAME.github.io/alees-software/`
   and the admin page at `https://YOURNAME.github.io/alees-software/admin.html`.

## Make the admin token (once)
1. GitHub > your photo > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Repository access: **Only select repositories** > choose this repository.
3. Permissions > Repository permissions > **Contents: Read and write**.
4. Choose an expiry date, generate, and copy the token.
5. Open the admin page, enter username, repository and token, press **Connect and load**.

Keep the token private. Never upload it to the repository or send it to anyone. When it expires, make a new one.
Anyone can open admin.html, but they cannot change your website without the token.

## Google Drive
- Upload your setup file (.zip is best) to Drive.
- **Free or trial version:** Share > General access > *Anyone with the link* (Viewer). Paste the link in the admin page.
- **Paid full version:** keep it *Restricted*. After you confirm payment, share it with the buyer's email address.
  Do not paste it into the admin page: everything there is public.
- Large files show a Google virus-scan warning before downloading. This is normal.

## Selling
1. In the admin page set your UPI ID and the price. Buyers see a QR code and a UPI button.
   Test with a small price first and check that the name shown in the UPI app is yours.
   Some UPI apps limit or block payments from links to personal UPI IDs; a merchant UPI ID avoids this.
2. Before sending software, check the money in your bank or UPI app. A screenshot alone can be faked.
3. For automatic card or netbanking payment, create a payment link (for example with Razorpay) and paste it in "Online payment link".

## Your own domain (later)
1. Buy the domain.
2. GitHub > repository > Settings > Pages > **Custom domain**: enter it and save.
3. At the domain seller's DNS settings add:
   - `CNAME` record: `www` -> `YOURNAME.github.io`
   - `A` records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
4. When the check passes, tick **Enforce HTTPS**.
On the new domain, type your GitHub username and repository once in the admin page.

## Updating a site that is already live
Use the update package. Upload all its files to the repository (same names replace the old ones) and commit.
It has no data.js, so your prices, contacts and software stay as they are.

## Malayalam, reviews, statistics
- Malayalam boxes left empty show the English text.
- The reviews section appears only after you add a review. Add only real ones.
- Statistics: at dash.cloudflare.com open Web Analytics, add your site, copy the token from the code snippet
  and paste it in the admin page. View the numbers in Cloudflare.

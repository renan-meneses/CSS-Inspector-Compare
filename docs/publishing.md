# Publishing

## Chrome Web Store

### Preparation
1. Update `manifest.json` version
2. Run `npm run validate:manifest`
3. Run `npm run build`
4. Run `npm run package`

### Submission Checklist
- [ ] Extension name and description are clear
- [ ] Icons are 128x128px minimum
- [ ] Screenshots show all major features
- [ ] Privacy policy is linked (if required)
- [ ] Permissions are justified in the description
- [ ] No remote code or inline scripts
- [ ] Extension works with Manifest V3

### Chrome Web Store Steps
1. Go to https://chrome.google.com/webstore/devconsole
2. Create new item or update existing
3. Upload the ZIP from `release/` directory
4. Fill in store listing details
5. Submit for review

## Microsoft Edge Add-ons

### Preparation
Same as Chrome Web Store preparation.

### Edge Add-ons Steps
1. Go to https://partner.microsoft.com/dashboard/microsoftedge/overview
2. Create new extension submission
3. Upload the ZIP from `release/` directory
4. Complete the submission form
5. Submit for review

## Version Updates

1. Update `version` in `manifest.json` and `package.json`
2. Update `CHANGELOG.md` with changes
3. Create a git tag: `git tag v1.0.1`
4. Push the tag: `git push origin v1.0.1`
5. GitHub Actions will build and create a release

## Privacy Disclosure

When submitting, disclose:
- The extension collects **no** personal data
- The extension only accesses active tab on user action
- All analysis data is stored locally in the browser
- No data is sent to external servers

# Michael Ng · Engineering portfolio

Open `index.html` to preview the site. The HTML, CSS, JavaScript, images and résumé are all local. There is no build step.

## Before publishing

- Review the introduction, UCLA education, Bruin Racing roles and technical skills in `index.html`.
- Each project’s `<article>` contains its preview and detail dialog. Keep the button's `aria-controls` and its dialog's `id` identical.
- Keep the email address in the header, résumé and contact section in sync. The copy button reads the displayed address.
- Update LinkedIn and GitHub in the introduction, résumé and contact section if the profile URLs change.
- Both download links use `output/pdf/michael-ng-resume.pdf`. If you change the PDF, update the résumé text in `index.html` as well. Both include your phone number.
- The introduction uses `assets/michael-ng.jpg`. Update its description in `index.html` when replacing it.

## Micromouse

The first project links to the [hardware](https://github.com/michaelng11/micromouse) and [firmware](https://github.com/michaelng11/Micromouse_2026_Code) repositories. The cover is a KiCad rendering of the PCB with representative component models and a blue solder mask. The two JPEGs are the original layout and schematic screenshots.

`micromouse.js` demonstrates the flood-fill strategy in a sample maze. The browser runs the simulation locally. Its route and timing are illustrative.

## Electrocardiogram

The [EKG repository](https://github.com/michaelng11/electrocardiogram) supplies the Arduino sketch and circuit diagram. The cover is a KiCad render of the EAGLE board with representative component models. The EAGLE files link downloads the original board and schematic together in `assets/ekg-eagle.zip`.

The EAGLE documents label U1 and U2 as MCP4131 devices. The GitHub diagram and résumé identify the amplifiers as AD623 and LM741. The description follows the latter two sources. Check the component labels before using the CAD files.

`ekg.js` illustrates the sketch’s ten-reading average using synthetic beat intervals. The waveform contains no recorded data.

## Buck-Boost Converter

The third project follows the [Buck_Boost_Michael_Ng branch](https://github.com/uugfuryemoji/SMV_Buck_Boost_2027/tree/Buck_Boost_Michael_Ng). The cover illustrates the LM51770 with a representative 38-pin package. The schematic is a local KiCad export from revision `b9b5ba9`. If the drawing changes, update `assets/buck-boost-schematic.svg` and check the controller and power stage zoom positions in `styles.css`.

## Publish on GitHub Pages

1. Put the files in your repository with `index.html` at the root. If using the ZIP, extract it first. Keep the `assets/` and `output/pdf/` directories intact.
2. In the repository, open **Settings → Pages**. Select **Deploy from a branch**, choose the branch containing the files, choose **/(root)** and save. [GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Open the published address. Check the portrait, each project, the PDF download and the email address.

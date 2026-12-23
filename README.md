# <img src="docs/about/mark.svg" width="36" height="36" alt="" align="center"> CVEDB API Dashboard

<!-- film -->
![Ten seconds of the dashboard on invented devices: the list is fetched, only the cameras are kept, and a vulnerability is looked up by its number](docs/about/flow.gif)

Devices in Kuwait exposed to the internet, and the vulnerabilities recorded on them.

**[Open it](https://siteq8.github.io/cvedb-api-dashboard/)** | [How it works](https://siteq8.github.io/cvedb-api-dashboard/about/) | [بالعربية](#بالعربية)
<!-- /film -->

A small backend asks Shodan with your own key, and a page shows the answer, filters it and saves it as CSV. Without a key the page shows a sample of 12 made-up devices. Nothing in the film is real either: the devices, the addresses, the organisations and the CVE numbers were invented for it.

## Run it

You need Node.js 18 or later and a [Shodan API key](https://account.shodan.io).

```bash
git clone https://github.com/SiteQ8/cvedb-api-dashboard.git
cd cvedb-api-dashboard/backend
npm install
cp .env.example .env
# write your key in .env, then:
node server.js
```

Open `http://localhost:5000` in a browser, leave the backend address as it is and press **Fetch devices**.

## What you see

- How many devices, ports, organisations and CVEs are in the list, and how many of the CVEs are critical
- A table of the devices: address, port, product, organisation, city, and the known CVEs with the most severe first
- A filter that looks for a word in everything Shodan returned about a device
- A lookup for one CVE by its number
- The list as a CSV file, as the filter leaves it

Severity follows the CVSS score: critical from 9, high from 7, medium from 4.

## The backend

| Request | Answer |
|---|---|
| `GET /api/iot-devices` | The first results of a Shodan search for the country, kept for 60 seconds |
| `GET /api/cve/:cve_id` | One CVE from [CVEDB](https://cvedb.shodan.io), the list of vulnerabilities Shodan publishes, kept for 10 minutes |
| `GET /api/health` | Whether the backend is running, and for which country |

| Setting in `.env` | Meaning |
|---|---|
| `SHODAN_API_KEY` | Your key. The backend does not start without it |
| `PORT` | 5000 unless you change it. If you do, change the address on the page too |
| `COUNTRY` | `KW` unless you change it to another two-letter code, such as `QA` |
| `PAGE_ORIGIN` | Empty, because the backend serves the page itself. If you open the page from another address, write that address here, such as `https://siteq8.github.io`. Pages of any other site cannot read the answers |

The key stays in the backend and never reaches the browser. It is sent only with the search for devices, since CVEDB needs none. The backend accepts 30 requests a minute from one address, stops waiting for Shodan after 15 seconds, and refuses a CVE number that is not in the right form. `npm test` tries it with a stand-in for Shodan, without a key.

## Limits

- The dashboard scans nothing. It shows what Shodan collected, which can be days or weeks old.
- The search names only the country, so the list holds every kind of device Shodan returns, and only the first page of results. Because it names a country, each search takes one query credit from your Shodan plan.
- Shodan infers most CVEs from the version a device announces. Treat each one as a lead to check.
- The backend has no sign-in, so run it on your own machine and do not publish it.
- Shodan offers CVEDB free of charge for non-commercial use only.

Use what you find only for devices you own or are asked to protect. Testing a device without permission is a crime in Kuwait and across the Arabian Gulf.

<!-- about -->
## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

This search helps me bring my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/), up to date. The ports left open belong to the chapter on network security, the vulnerabilities ranked by severity to the one on security operations, and the cameras, printers and controllers to the one on emerging technologies.

CVEDB API Dashboard is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

<div dir="rtl">

## بالعربية

<!-- film-ar -->
الأجهزة المكشوفة على الإنترنت في الكويت والثغرات المسجلة عليها.

**[افتحها](https://siteq8.github.io/cvedb-api-dashboard/)** | [شرحها](https://siteq8.github.io/cvedb-api-dashboard/about/ar/)
<!-- /film-ar -->

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="280" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

أستعين بهذا البحث في تحديث كتابي [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/)، فالمنافذ المتروكة على الإنترنت في فصل أمن الشبكات، وترتيب الثغرات بحسب خطورتها في فصل أمن الأنظمة ونقاط النهاية، والكاميرات والطابعات وأجهزة التحكم في فصل أمن الأنظمة الصناعية وإنترنت الأشياء.

&rlm;CVEDB API Dashboard من عمل [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات في الكويت، و[هذه بقية أدواتي](https://github.3li.info/ar/).

<br clear="both">

</div>
<!-- /about -->

## Licence

MIT, see [LICENSE](LICENSE). The fonts of the pages are Passion One, Lalezar, Cairo and IBM Plex Mono, all under the SIL Open Font License.

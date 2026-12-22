<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/about/logo-dark.svg">
    <img src="docs/about/logo.svg" height="84" alt="CVEDB API Dashboard">
  </picture>
</p>
<!-- /logo -->

# CVEDB API Dashboard

The devices in Kuwait that Shodan sees from the internet, with the known vulnerabilities it records for each. A small backend asks Shodan with your own key, and a page shows the answer, filters it and saves it as CSV.

[![The dashboard with its sample: counts, a table of devices with their CVEs, and the CVE lookup](docs/about/shot-en.webp)](https://siteq8.github.io/cvedb-api-dashboard/)

The picture and the [live page](https://siteq8.github.io/cvedb-api-dashboard/) show a sample of 12 made-up devices. The real ones come from your own backend.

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

Use what you find only for devices you own or are asked to protect. Testing a device without permission is a crime in Kuwait and across the Gulf.

<!-- about -->
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

CVEDB API Dashboard is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). Before each edition the same search is run again, and the chapter gets the ports and products that show up that day, with the date. It adds:

- Ports that organisations leave open to the internet without knowing it (chapter 8, Network and Cloud Security, Residency and Sovereignty)
- Vulnerabilities ranked by severity on devices that are really exposed (chapter 19, Security Operations, Threat Intelligence and Incident Response)
- Exposed cameras, printers and controllers, as examples of the Internet of Things (chapter 22, Emerging Technologies)

The [About page](https://siteq8.github.io/cvedb-api-dashboard/about/) shows where each of these lands in the book.

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

&rlm;CVEDB API Dashboard صفحة تعرض الأجهزة التي يراها Shodan مكشوفة على الإنترنت في الكويت، وأمام كل جهاز ما سجل عليه من ثغرات معروفة.

الأداة من إعداد [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

قبل كل طبعة يعاد البحث نفسه، فيكتب في الفصل ما يظهر يومها من منافذ ومنتجات مع تاريخ البحث.

- منافذ تتركها الجهات مفتوحة على الإنترنت دون أن تعلم (الفصل 7، أمن الشبكات)
- ترتيب الثغرات بحسب خطورتها على أجهزة مكشوفة فعلا (الفصل 8، أمن الأنظمة ونقاط النهاية)
- أمثلة من إنترنت الأشياء على أجهزة مكشوفة، ككاميرات المراقبة والطابعات وأجهزة التحكم (الفصل 12، أمن الأنظمة الصناعية وإنترنت الأشياء)

في [صفحة عن الأداة](https://siteq8.github.io/cvedb-api-dashboard/about/ar/) موضع كل إضافة من فصول الكتاب.

<br clear="both">

</div>
<!-- /about -->

## Licence

MIT, see [LICENSE](LICENSE). The fonts of the page are Alexandria and IBM Plex Mono, both under the SIL Open Font License.

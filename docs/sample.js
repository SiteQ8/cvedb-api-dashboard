// Twelve made-up devices for the first view of the page, in the shape Shodan returns.
// The addresses come from the ranges kept for documentation (RFC 5737) and the organisations do not exist.
// The CVE numbers and their scores are real.
const at = (city) => ({ city, country_name: 'Kuwait' });
const SAMPLE = [
  { ip_str: '192.0.2.14', port: 80, product: 'Hikvision IP camera', org: 'Example Telecom', location: at('Hawalli'), vulns: { 'CVE-2021-36260': { cvss: 9.8 } } },
  { ip_str: '192.0.2.37', port: 554, product: 'Dahua IP camera', org: 'Example Telecom', location: at('Salmiya'), vulns: { 'CVE-2021-33044': { cvss: 9.8 } } },
  { ip_str: '192.0.2.81', port: 8291, product: 'MikroTik RouterOS', org: 'Example Networks', location: at('Al Farwaniyah'), vulns: { 'CVE-2018-14847': { cvss: 9.1 } } },
  { ip_str: '198.51.100.6', port: 443, product: 'Cisco IOS XE', org: 'Example University', location: at('Kuwait City'), vulns: { 'CVE-2023-20198': { cvss: 10 } } },
  { ip_str: '198.51.100.22', port: 623, product: 'IPMI server management', org: 'Example Data Centre', location: at('Kuwait City'), vulns: { 'CVE-2013-4786': { cvss: 7.5 } } },
  { ip_str: '198.51.100.40', port: 22, product: 'OpenSSH', org: 'Example University', location: at('Kuwait City'), vulns: { 'CVE-2018-15473': { cvss: 5.3 } } },
  { ip_str: '198.51.100.77', port: 502, product: 'Modbus gateway', org: 'Example Water Works', location: at('Al Ahmadi') },
  { ip_str: '203.0.113.9', port: 102, product: 'Siemens S7 controller', org: 'Example Factory', location: at('Al Ahmadi') },
  { ip_str: '203.0.113.18', port: 9100, product: 'Network printer', org: 'Example Clinic', location: at('Al Jahra') },
  { ip_str: '203.0.113.25', port: 47808, product: 'BACnet building controller', org: 'Example Hotel', location: at('Salmiya') },
  { ip_str: '203.0.113.60', port: 1883, product: 'MQTT broker', org: 'Example Farm', location: at('Al Wafra') },
  { ip_str: '203.0.113.92', port: 8080, product: 'Zyxel NAS', org: 'Example Clinic', location: at('Hawalli'), vulns: { 'CVE-2020-9054': { cvss: 9.8 } } },
];

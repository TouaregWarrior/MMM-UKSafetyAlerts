# MMM-UKSafetyAlerts

A [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror) module by TouaregWarrior displaying recent official food recalls, allergy alerts and consumer product safety notices.

## Example

![Screenshot](MMM-UKSafetyAlerts.png)

Example from a pre-release test mirror. The final release includes brighter hazard text and a shorter footer.

## Features

- Food recalls, allergy alerts, food alerts for action and consumer product safety notices.
- Automatic rotation with balanced food and product allocations.
- Optional retailer, brand, allergen and category text filters.
- Compact risk and consumer advice previews, where available.
- Configurable width, header, colours and update timestamp.
- Independent feed failure indicators, in-memory caching and diagnostic logging.
- No API keys or subscriptions required.

## Requirements

- MagicMirror²
- Node.js 20 or newer (and the version required by your MagicMirror² installation).
- Internet connection.
- `fast-xml-parser` npm dependency, installed using the commands below.

## Installation

Run the following commands to install the module:

```shell
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-UKSafetyAlerts.git
cd MMM-UKSafetyAlerts
npm install --omit=dev
```

Alternatively, extract the release ZIP into `~/MagicMirror/modules/` so that the module files are in `~/MagicMirror/modules/MMM-UKSafetyAlerts/`, then run `npm install --omit=dev` from that directory.

Add the configuration below and restart MagicMirror². If managed by PM2, run `pm2 restart MagicMirror` (adjust the process name if necessary).

## Updating

Run the following commands to update the module:

```shell
cd ~/MagicMirror/modules/MMM-UKSafetyAlerts
git pull
npm install --omit=dev
```

For ZIP installations, replace the module files with the new release and run the same npm installation command. Restart MagicMirror².

## Configuration

To use this module, add the following configuration block to the modules array in the `config/config.js` file:

```js
{
  module: "MMM-UKSafetyAlerts",
  position: "top_right",
  header: "UK Safety Alerts",
  config: {}
},
```

## Configuration Options

| Option | Description | Default |
|--------|-------------|---------|
| `header` | Standard MagicMirror² header, outside `config`. Change to rename the module. | `"UK Safety Alerts"` (fallback) |
| `width` | Module width | `"350px"` |
| `updateInterval` | Refresh milliseconds (minimum 300000) | `3600000` |
| `rotationInterval` | Rotation milliseconds (minimum 5000) | `15000` |
| `maxAlerts` | Maximum notices | `10` |
| `maxFoodAlerts` | Preferred food notice allocation; 0 excludes food notices | `5` |
| `maxProductAlerts` | Preferred consumer product allocation; 0 excludes product notices | `5` |
| `alternateSources` | Alternate food and product notices; false sorts by newest | `true` |
| `maxAgeDays` | Maximum age in days | `30` |
| `showFoodRecalls` | Include food recalls and alerts for action | `true` |
| `showAllergyAlerts` | Include allergy alerts | `true` |
| `showProductRecalls` | Include product recalls | `true` |
| `showSafetyAlerts` | Include safety alerts | `true` |
| `showSafetyReports` | Include routine safety reports | `false` |
| `retailers` | Retailer text matches | `[]` |
| `brands` | Brand text matches | `[]` |
| `allergens` | Allergen text matches for allergy alerts only | `[]` |
| `categories` | Category text matches | `[]` |
| `showRisk` | Show available risk | `true` |
| `showAdvice` | Show available advice | `true` |
| `showDate` | Show notice date | `true` |
| `showSource` | Show source | `true` |
| `showUpdateTime` | Show last successful fetch time | `true` |
| `showRotationIndicator` | Show rotation count | `true` |
| `showOfficialLink` | Show clickable official notice link | `false` |
| `maxRiskLength` | Risk preview character limit; 0 disables shortening | `180` |
| `maxAdviceLength` | Advice preview character limit; 0 disables shortening | `180` |
| `showFooter` | Show official notice reminder; always shown for shortened text | `true` |
| `useColors` | Enable colour highlighting | `true` |

The overall `maxAlerts` cap applies first; unused source allocations may be filled by the other enabled source. Source counts are logged on each refresh. Filters are case-insensitive text matches, not authoritative product classifications. Multiple values within a filter are alternatives; different filters are combined. Empty filters do not restrict results. The displayed timestamp is the most recent successful source fetch, not the publication date. Notice dates prefer the source's modified or updated date when available.

### Full Configuration Example

```js
{
    module: "MMM-UKSafetyAlerts",
    position: "top_right",
    header: "UK Safety Alerts",
    config: {
        width: "350px",
        updateInterval: 3600000,
        rotationInterval: 15000,
        maxAlerts: 10,
        maxFoodAlerts: 5,
        maxProductAlerts: 5,
        maxAgeDays: 30,
        alternateSources: true,
        showFoodRecalls: true,
        showAllergyAlerts: true,
        showProductRecalls: true,
        showSafetyAlerts: true,
        showSafetyReports: false,
        retailers: [],
        brands: [],
        allergens: [],
        categories: [],
        showRisk: true,
        showAdvice: true,
        showDate: true,
        showSource: true,
        showUpdateTime: true,
        showRotationIndicator: true,
        showOfficialLink: false,
        maxRiskLength: 180,
        maxAdviceLength: 180,
        showFooter: true,
        useColors: true
    }
},
```

## Data Sources

- [Food Standards Agency food alerts](https://data.food.gov.uk/food-alerts/ui/reference) — food recalls and allergy alerts.
- [Office for Product Safety and Standards](https://www.gov.uk/product-safety-alerts-reports-recalls) — consumer product notices via Atom; hazard and corrective action details are retrieved where available through the GOV.UK Content API.

Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), where applicable. No government endorsement is implied. Comprehensive UK coverage, including Scotland and Northern Ireland, has not been verified.

This module is a supplementary information display, not a comprehensive safety notification service. Always consult official notices for full advice and affected batches or models. Shortened previews use ellipses and retain an official notice reminder. A notice outside the configured age limit is not necessarily resolved.

## Troubleshooting

- **No notices:** Check internet connectivity, enabled alert types, filters and `maxAgeDays`. An empty list does not establish that products are safe.
- **Only one source appears:** Check source allocations and enable both relevant alert types. A source may have no eligible notices.
- **Missing risk or advice:** Some notices lack extractable details. Consult the official notice.
- **Unavailable or stale feed:** The module marks failed sources separately and retains cached notices in memory until restart.
- **Module does not load:** Run `npm install --omit=dev` and check the MagicMirror² logs.

For PM2 installations, inspect diagnostics with:

```shell
pm2 logs MagicMirror --lines 100 --nostream | grep -i UKSafetyAlerts
```

For development, run `npm test` from the module directory to execute offline fixture tests. These do not test live feed availability or the rendered display. No public MagicMirror notifications are documented; internal socket messages are used for data fetching.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for details of changes and improvements.

## Support Development

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time. Your support is greatly appreciated.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

See [LICENSE](LICENSE) for details. This module is released under the MIT licence. See also the [Code of Conduct](CODE_OF_CONDUCT.md).

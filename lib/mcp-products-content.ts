// Public product-level information; implementation identifiers remain private.
export const MCP_POLICY_DATE = '2026-12-16';

export const MCP_PRODUCT_PAGES = {
  '/mcp': {
    title: 'Oaslananka MCP Products',
    description: 'Permission-based engineering integrations and connected-account workflows.',
    body: `Oaslananka MCP Products is a collection of integrations maintained by Osman Aslan. Model Context Protocol (MCP) connects compatible assistants and tools to resources that users explicitly authorize.

## Engineering and productivity

- [KiCad MCP Pro](https://github.com/oaslananka/kicad-mcp-pro): schematic and PCB workflows, design checks and manufacturing preparation.
- [EasyEDA MCP Pro](https://github.com/oaslananka/easyeda-mcp-pro): controlled design inspection, editing and validation.
- SSH MCP Pro: permission-controlled remote device and engineering workflows.
- Connected-account integrations: authorized Google service access for account administration, reporting, document and email productivity.

Google sign-in identifies the account. Optional service connections request separate permissions. Only connect services you need. These tools are intended for authorized users and user-directed tasks; this page does not offer unrestricted access or public registration.

## Policies and support

- [MCP Products privacy policy](/mcp/privacy)
- [MCP Products terms of use](/mcp/terms)
- [Contact and privacy requests](/contact)

These are independent integrations, not official Google, KiCad or EasyEDA products.`,
  },
  '/mcp/privacy': {
    title: 'MCP Products privacy policy',
    description: 'How the integrations access, use, store, share and delete authorized account data.',
    body: `This notice covers Oaslananka MCP Products, maintained by Osman Aslan. The [portfolio privacy notice](/privacy) separately describes website visits and contact inquiries.

## Information accessed and why

Google sign-in may provide an account identifier, email address and requested basic profile information to identify the connected account. Optional connections use permissions selected by the user and granted by Google:

- AdMob: publisher accounts, applications, ad units and reports for account administration.
- Search Console: sites, search performance, sitemaps and inspection results for website administration.
- Google Analytics: properties and reports for requested analysis.
- Google Play Console: application and developer reporting data, including crash and performance metrics.
- Gmail read: mailbox labels, messages and contents for requested email tasks. Gmail send, separately granted, enables user-directed messages.
- Google Drive read: file metadata and supported document content for requested search and reading.
- YouTube: channel, video and analytics data for requested administration and analysis.

Engineering integrations may process selected project, design or device information necessary for the requested task. Google account connection does not authorize unrelated resources.

## Access, storage and protection

Authorization is obtained through Google's OAuth flow. Hosted connected-account functionality stores authorization credentials in encrypted form and retains account identifiers, selected permissions and connection settings while connected. Credentials are used to call the selected provider API, not to reveal credentials to assistants.

Requested results may be returned to the user or their explicitly connected client. Hosted connected-account functionality may retain encrypted operation details, including inputs, results and errors, for security and troubleshooting. Its current live activity retention policy is seven days, subject to scheduled cleanup. Encrypted recovery backups may retain earlier records until rotation. Local or separately operated integrations can have different storage arrangements.

Access controls restrict stored connection details and activity records to authorized access. No security measure eliminates all risk.

## Sharing and limited use

Selected data is processed by the relevant provider to fulfill authorized requests. Requested results may be transferred to an explicitly connected assistant or MCP client for the user-facing task. Those clients have separate processing and retention settings. Only connect clients whose handling of Google data meets applicable Google requirements.

The use and transfer of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements, and applicable [Google Workspace user data and developer policy](https://developers.google.com/workspace/workspace-api-user-data-developer-policy). Google user data is not used by these integrations for advertising targeting, resale or generalized AI model training. Access and transfer must be limited to permitted user-facing functionality and purposes. Human access is restricted to circumstances permitted by applicable Google policies.

## Revocation, deletion and choices

Disconnect a Google account through the integration's account settings. The connected-account service removes stored account authorization and attempts to revoke the grant. You may also revoke access through [Google Account connections](https://myaccount.google.com/connections). Revocation stops future access; it does not erase data already returned to your connected clients or independently stored there.

For deletion of remaining records, access, correction or retention questions, use the [contact page](/contact). Requests are subject to reasonable identity verification, applicable legal obligations and backup rotation. Do not include passwords, tokens or confidential message contents.

## Changes and contact

Material changes to data use require updated disclosures and any necessary consent. Contact the maintainer via the [contact page](/contact). See also the [terms of use](/mcp/terms).`,
  },
  '/mcp/terms': {
    title: 'MCP Products terms of use',
    description: 'Conditions for authorized use of engineering and account integrations.',
    body: `These terms apply to Oaslananka MCP Products maintained by Osman Aslan. They do not replace open-source licenses, third-party service terms or mandatory legal rights.

## Authorized use

Use integrations only with accounts, devices, projects and information you are authorized to access. Choose minimum necessary permissions. Do not bypass access controls, impersonate others, abuse quotas, distribute credentials or use the services unlawfully.

Review requests and approve consequential actions, including engineering changes, remote device operations and outbound messages. Account permission does not remove the need for authorization for a particular action.

## External services and data

Google and other providers have their own terms, availability and authorization requirements. Google API use is subject to the [Google APIs Terms of Service](https://developers.google.com/terms) and applicable user-data policies. Do not use Google data for unrelated advertising, resale, unauthorized disclosure or generalized model training. Review privacy settings and terms of connected assistants.

The [MCP Products privacy policy](/mcp/privacy) explains data use and account disconnection.

## Engineering review and availability

Tool results and AI-assisted suggestions may be incomplete or incorrect. Review designs and manufacturing outputs with appropriately qualified people before relying on them. These products do not provide certification or professional engineering sign-off.

Availability and capabilities may change. No uninterrupted service or error-free result is guaranteed. Use appropriate safeguards and backups. Nothing in these terms excludes rights or liabilities that cannot lawfully be excluded.

## Support and changes

For questions, security concerns or data requests, use the [contact page](/contact). Material changes will be reflected here. See [the product overview](/mcp).`,
  },
} as const;

export type McpProductPath = keyof typeof MCP_PRODUCT_PAGES;

export function getMcpProductPage(path: string) {
  return Object.hasOwn(MCP_PRODUCT_PAGES, path)
    ? MCP_PRODUCT_PAGES[path as McpProductPath]
    : null;
}

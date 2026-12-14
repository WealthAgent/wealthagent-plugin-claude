# WealthAgent for Claude

![WealthAgent](assets/wealthagent-icon.png)

**Preview only. Customer connections are unavailable.**

Review your Canadian retirement plan in Claude. Ask how income covers expenses,
which accounts fund withdrawals or how a saved scenario changes your projections.
WealthAgent calculates forecasts from the assumptions you saved. The seven
workflows also cover plan details, projected taxes, saved stress tests and
estate projections.

## Try asking

- Which of my retirement plans and saved scenarios can I review?
- Show my income, expenses and cash flow over the first five years of my plan.
- Compare my base plan with my saved earlier retirement scenario. When do shortfalls first appear?
- Which account types fund withdrawals under my saved strategy?
- When did I last run a stress test, and is it still current?

## Access and setup

You need an existing [WealthAgent](https://wealthagent.ca/en-ca/) account with Plus
or Premium access. Premium also lets you review saved recommendations and
scenario changes. WealthAgent is available to individuals of legal age in
Canada outside Quebec. Claude's own terms and charges may apply.

For accounts with preview access, follow these steps.

1. Install the plugin in Claude. In chat or Cowork, open the plugin's
   **Connectors** section to find WealthAgent. Claude Code loads the server
   directly. Installing the plugin alone grants no access to your plans.
2. In WealthAgent, open **Manage account → Connections**. Read the disclosure
   for the application you are using and turn it on. Claude and Claude Code
   require separate permissions. If the application is missing, your account
   cannot connect through it.
3. Connect to WealthAgent in Claude and authorize the same account in the
   sign-in window. Never enter passwords or tokens in a conversation.
4. Ask which plans you can review. If a shared plan is missing, check your
   membership and ask the owner to check consent for the same application.

## Data and permissions

The plugin includes written workflows and one connection to
`https://mcp.wealthagent.ca`. It runs no local programs and stores no plan
data itself. Claude sends requests such as plan references and forecast
periods to WealthAgent. Claude can receive display names, household details,
financial records and projections for authorized plans and scenarios.
Review [Anthropic's privacy policy](https://www.anthropic.com/legal/privacy)
and the data settings for your Claude account before connecting.

Consent covers current and future plans you own and plans shared with you
when their owners enable the same application. Eligible collaborators who
enable that application can also access plans you share with them.

To withdraw access, turn the application off in **Manage account → Connections**.
This stops future access through your account and through that application
to plans you own. Disconnect it in Claude too. Withdrawal cannot recall
information already sent to Claude.

## Limits

The connection is read-only. It cannot edit plans, create scenarios, start
stress tests, generate recommendations, trade or process payments. Save
different assumptions in WealthAgent before asking about them. Check the
plan revision, period and currency in each answer. Projections are estimates.
WealthAgent provides self-directed retirement modelling software and does
not provide financial, investment, tax or legal advice.

[Privacy](https://wealthagent.ca/privacy-policy/) · [Terms](https://wealthagent.ca/terms-of-service/) · [Support](https://wealthagent.ca/en-ca/contact/)

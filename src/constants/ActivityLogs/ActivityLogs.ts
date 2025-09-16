export const AccountingAdminAPIEndpoints = [
  //Accounting
  {
    label: "/api/v1/accounting/account_heads/{id}/",
    value: "Account heads updated",
    method: "PUT",
  },
  {
    label: "/api/v1/accounting/account_heads/{id}/",
    value: "Account heads partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/accounting/account_heads/{id}/",
    value: "Account heads deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/accounting/add-seed-capital/",
    value: "Seed capital added",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/add-seed-capital/{id}/",
    value: "Seed capital updated",
    method: "PUT",
  },
  {
    label: "/api/v1/accounting/add-seed-capital/{id}/",
    value: "Seed capital partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/accounting/add-seed-capital/{id}/",
    value: "Seed capital deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/accounting/allotment-excel-json-calculator/",
    value: "Allotment excel JSON calculated",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/approve-pending-day-close",
    value: "Pending day close approved",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/day-close/",
    value: "Day close created",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/initial-scheme-allotted",
    value: "Initial scheme allotted",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/journals/",
    value: "Journal created",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/journals/approve-pending",
    value: "Pending journal approved",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/journals/reject-pending",
    value: "Pending journal rejected",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/ledger_heads/",
    value: "Ledger head created",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/ledger_heads/{id}/",
    value: "Ledger head updated",
    method: "PUT",
  },
  {
    label: "/api/v1/accounting/ledger_heads/{id}/",
    value: "Ledger head partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/accounting/ledger_heads/{id}/",
    value: "Ledger head deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/accounting/reject-pending-day-close",
    value: "Pending day close rejected",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/scheme-details/",
    value: "Scheme details created",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/scheme-details/{id}/",
    value: "Scheme details updated",
    method: "PUT",
  },
  {
    label: "/api/v1/accounting/scheme-details/{id}/",
    value: "Scheme details partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/accounting/scheme-details/{id}/",
    value: "Scheme details deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/accounting/sub_ledger_heads/",
    value: "Sub ledger head created",
    method: "POST",
  },
  {
    label: "/api/v1/accounting/sub_ledger_heads/{id}/",
    value: "Sub ledger head updated",
    method: "PUT",
  },
  {
    label: "/api/v1/accounting/sub_ledger_heads/{id}/",
    value: "Sub ledger head partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/accounting/sub_ledger_heads/{id}/",
    value: "Sub ledger head deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/auction/allotted-auction/",
    value: "Allotted auction updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/auction/allotted-reject/",
    value: "Allotted auction rejected",
    method: "POST",
  },
  {
    label: "/api/v1/auction/approve-allotted-pending/",
    value: "Pending allotted auction approved",
    method: "POST",
  },
  {
    label: "/api/v1/auction/approve-pending/",
    value: "Pending auction approved",
    method: "POST",
  },
  {
    label: "/api/v1/auction/create/",
    value: "Auction created",
    method: "POST",
  },
  {
    label: "/api/v1/auction/reject-pending/",
    value: "Pending auction rejected",
    method: "POST",
  },
  {
    label: "/api/v1/auction/update/{id}/",
    value: "Auction updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/banks/account/interest-rate/update/",
    value: "Bank account interest rate updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/banks/accounts",
    value: "Bank account created",
    method: "POST",
  },
  {
    label: "/api/v1/banks/accounts/approve-pending",
    value: "Pending bank account approved",
    method: "POST",
  },
  {
    label: "/api/v1/banks/accounts/reject-pending",
    value: "Pending bank account rejected",
    method: "POST",
  },
  {
    label: "/api/v1/banks/accounts/{id}",
    value: "Bank account updated",
    method: "PUT",
  },
  {
    label: "/api/v1/banks/accounts/{id}",
    value: "Bank account partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/banks/accounts/{id}",
    value: "Bank account deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/banks/bank-details/",
    value: "Bank details created",
    method: "POST",
  },
  {
    label: "/api/v1/banks/bank-details/{id}/",
    value: "Bank details updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/banks/branch-details/",
    value: "Branch details created",
    method: "POST",
  },
  {
    label: "/api/v1/banks/branch-details/{id}/",
    value: "Branch details deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/batch-update/settlement-entry/file/",
    value: "Settlement entry file uploaded",
    method: "POST",
  },
  {
    label: "/api/v1/batch-update/stock-bond-approved/",
    value: "Stock bond batch approved",
    method: "POST",
  },
  {
    label: "/api/v1/batch-update/stock-bond-approved/file/",
    value: "Stock bond approval file uploaded",
    method: "POST",
  },
  {
    label: "/api/v1/batch-update/stock-bond-batch-update/",
    value: "Stock bond batch updated",
    method: "POST",
  },
  {
    label: "/api/v1/batch-update/stock-bond-confirm-update/",
    value: "Stock bond update confirmed",
    method: "POST",
  },
  {
    label: "/api/v1/bonds/approve-pending-settlements",
    value: "Pending bond settlements approved",
    method: "POST",
  },
  {
    label: "/api/v1/bonds/reject-pending-settlements",
    value: "Pending bond settlements rejected",
    method: "POST",
  },
  {
    label: "/api/v1/bonds/transactions/approve-pending",
    value: "Pending bond transaction approved",
    method: "POST",
  },
  {
    label: "/api/v1/bonds/transactions/create",
    value: "Bond transaction created",
    method: "POST",
  },
  {
    label: "/api/v1/bonds/transactions/reject-pending",
    value: "Pending bond transaction rejected",
    method: "POST",
  },
  {
    label: "/api/v1/bonds/transactions/settle",
    value: "Bond transaction settled",
    method: "POST",
  },
  { label: "/api/v1/bonds/{id}/", value: "Bond updated", method: "PUT" },
  {
    label: "/api/v1/bonds/{id}/",
    value: "Bond partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/dividend/approve-pending-dividend-settlement/",
    value: "Pending dividend settlement approved",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/approve-pending/",
    value: "Pending dividend approved",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/create-dividend-settlement/",
    value: "Dividend settlement created",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/create/",
    value: "Dividend created",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/eligible-share-units/",
    value: "Eligible share units calculated",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/reject-pending-dividend-settlement/",
    value: "Pending dividend settlement rejected",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/reject-pending/",
    value: "Pending dividend rejected",
    method: "POST",
  },
  {
    label: "/api/v1/dividend/update/{id}/",
    value: "Dividend updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/fees-and-commissions/approve",
    value: "Fees and commissions approved",
    method: "POST",
  },
  {
    label: "/api/v1/fees-and-commissions/calculate",
    value: "Fees and commissions calculated",
    method: "POST",
  },
  {
    label: "/api/v1/fees-and-commissions/confirm",
    value: "Fees and commissions confirmed",
    method: "POST",
  },
  {
    label: "/api/v1/fees-and-commissions/reject",
    value: "Fees and commissions rejected",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/approve-pending-interest-collection/",
    value: "Pending interest collection approved",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/approve-pending/",
    value: "Pending fix deposit approved",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/approved-pending-cancel-fd/",
    value: "Pending fix deposit cancellation approved",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/cancel-fix-deposit/{id}/",
    value: "Fix deposit cancelled",
    method: "PUT",
  },
  {
    label: "/api/v1/fix-deposit/cancel-fix-deposit/{id}/",
    value: "Fix deposit cancellation updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/fix-deposit/create-fix-deposit/",
    value: "Fix deposit created",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/fix-deposit-mature/{id}/",
    value: "Fix deposit matured",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/fix-deposit-mature/{id}/",
    value: "Fix deposit maturity updated",
    method: "PUT",
  },
  {
    label: "/api/v1/fix-deposit/fix-deposit-mature/{id}/",
    value: "Fix deposit maturity partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/fix-deposit/interest-collection-adjustment/",
    value: "Interest collection adjusted",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/reject-pending-cancel-fd/",
    value: "Pending fix deposit cancellation rejected",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/reject-pending-interest-collection/",
    value: "Pending interest collection rejected",
    method: "POST",
  },
  {
    label: "/api/v1/fix-deposit/reject-pending/",
    value: "Pending fix deposit rejected",
    method: "POST",
  },
  { label: "/api/v1/ipo/", value: "IPO created", method: "POST" },
  { label: "/api/v1/ipo/", value: "IPO updated", method: "PATCH" },
  {
    label: "/api/v1/ipo/allotted-approve-pending/",
    value: "Pending allotted IPO approved",
    method: "PATCH",
  },
  {
    label: "/api/v1/ipo/approve-pending/",
    value: "Pending IPO approved",
    method: "POST",
  },
  {
    label: "/api/v1/ipo/final-ipo-approve/",
    value: "Final IPO approved",
    method: "POST",
  },
  {
    label: "/api/v1/ipo/reject-alloted-ipo/",
    value: "Allotted IPO rejected",
    method: "POST",
  },
  {
    label: "/api/v1/ipo/reject-pending/",
    value: "Pending IPO rejected",
    method: "POST",
  },
  { label: "/api/v1/ipo/{id}/", value: "IPO created", method: "POST" },
  { label: "/api/v1/ipo/{id}/", value: "IPO updated", method: "PATCH" },
  {
    label: "/api/v1/parameters/annual-operating-fees/",
    value: "Annual operating fees updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/approve-pending-ltp/",
    value: "Pending LTP approved",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/approve-request-transfer-share/",
    value: "Share transfer request approved",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/approve-transfer-share/",
    value: "Share transfer approved",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/bank-details/",
    value: "Bank details created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/bank-details/{id}/",
    value: "Bank details updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/branch-details/",
    value: "Branch details created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/branch-details/{id}/",
    value: "Branch details deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/cgt-charge/",
    value: "CGT charge created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/cgt-charge/{id}/",
    value: "CGT charge updated",
    method: "PUT",
  },
  {
    label: "/api/v1/parameters/cgt-charge/{id}/",
    value: "CGT charge partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/commission-charge/",
    value: "Commission charge created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/commission-charge/",
    value: "Commission charge updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/commission-charge/",
    value: "Commission charge deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/commission-charge/{id}/",
    value: "Commission charge created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/commission-charge/{id}/",
    value: "Commission charge updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/commission-charge/{id}/",
    value: "Commission charge deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/extra-parameters/",
    value: "Extra parameters created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/fees-and-charges/",
    value: "Fees and charges updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/file-upload/",
    value: "File uploaded",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/investment-thresh-hold/",
    value: "Investment threshold created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/ipo-lock-in-period/",
    value: "IPO lock-in period created",
    method: "POST",
  },
  { label: "/api/v1/parameters/ltp/", value: "LTP created", method: "POST" },
  {
    label: "/api/v1/parameters/market-cap/",
    value: "Market cap created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/market-cap/",
    value: "Market cap updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/market-cap/",
    value: "Market cap deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/market-cap/{id}/",
    value: "Market cap created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/market-cap/{id}/",
    value: "Market cap updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/market-cap/{id}/",
    value: "Market cap deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/min-commission-charge/",
    value: "Minimum commission charge updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/non-trading-day/",
    value: "Non-trading day created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/reject-transfer-share/",
    value: "Share transfer rejected",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/sebon-charge/",
    value: "SEBON charge created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/sebon-charge/{id}/",
    value: "SEBON charge updated",
    method: "PUT",
  },
  {
    label: "/api/v1/parameters/sebon-charge/{id}/",
    value: "SEBON charge partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/sebon-charge/{id}/",
    value: "SEBON charge deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/sectors/",
    value: "Sector created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/sectors/{id}/",
    value: "Sector updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/stock-broker/",
    value: "Stock broker created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/stock-broker/{id}/",
    value: "Stock broker updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/stock-broker/{id}/",
    value: "Stock broker deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/stocks/",
    value: "Stock created",
    method: "POST",
  },
  {
    label: "/api/v1/parameters/stocks/{id}/",
    value: "Stock updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/parameters/stocks/{id}/",
    value: "Stock deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/parameters/transaction-bank-accounts",
    value: "Transaction bank account created",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/approve-pending-stock-settlement/",
    value: "Pending stock settlement approved",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/approve-stock-transaction/",
    value: "Stock transaction approved",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/create-stock-settlement/",
    value: "Stock settlement created",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/create-stock-transaction/",
    value: "Stock transaction created",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/reject-pending-stock-settlement/",
    value: "Pending stock settlement rejected",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/reject-pending-stock-transaction/",
    value: "Pending stock transaction rejected",
    method: "POST",
  },
  {
    label: "/api/v1/stock_transactions/reject-stock-transaction/{id}/",
    value: "Stock transaction rejected",
    method: "DELETE",
  },
  {
    label: "/api/v1/stock_transactions/stock-change-price/{id}/",
    value: "Stock price changed",
    method: "PUT",
  },
  {
    label: "/api/v1/users/auth/token/",
    value: "Authentication token created",
    method: "POST",
  },
  {
    label: "/api/v1/users/auth/token/refresh/",
    value: "Authentication token refreshed",
    method: "POST",
  },
  {
    label: "/api/v1/users/auth/token/verify/",
    value: "Authentication token verified",
    method: "POST",
  },
  { label: "/api/v1/users/me/", value: "User profile updated", method: "PUT" },
  {
    label: "/api/v1/users/me/",
    value: "User profile partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/users/me/change-password/",
    value: "User password changed",
    method: "PUT",
  },
  {
    label: "/api/v1/users/me/change-password/",
    value: "User password changed",
    method: "PATCH",
  },
  {
    label: "/api/v1/users/register/",
    value: "User registered",
    method: "POST",
  },
  { label: "/api/v1/users/{id}/", value: "User updated", method: "PUT" },
  {
    label: "/api/v1/users/{id}/",
    value: "User partially updated",
    method: "PATCH",
  },
  { label: "/api/v1/users/{id}/", value: "User deleted", method: "DELETE" },
  {
    label: "/api/v1/users/{id}/change-password/",
    value: "User password changed",
    method: "PUT",
  },
  {
    label: "/api/v1/users/{id}/change-password/",
    value: "User password changed",
    method: "PATCH",
  },
  {
    label: "/api/v1/wallets/pending-entries/approve",
    value: "Pending wallet entries approved",
    method: "POST",
  },
  {
    label: "/api/v1/wallets/pending-entries/reject",
    value: "Pending wallet entries rejected",
    method: "POST",
  },
  {
    label: "/api/v1/wallets/wallet-entry",
    value: "Wallet entry created",
    method: "POST",
  },

  //Admin

  {
    label: "/api/v1/client/boid-correction/bankaccount/create/",
    value: "BOID correction bank account created",
    method: "POST",
  },
  {
    label: "/api/v1/client/boid-correction/boid/create/",
    value: "BOID correction created",
    method: "POST",
  },
  {
    label: "/api/v1/client/drep-enrollment/",
    value: "DREP enrollment created",
    method: "POST",
  },
  {
    label: "/api/v1/client/issue-and-feedback/",
    value: "Issue and feedback created",
    method: "POST",
  },
  {
    label: "/api/v1/client/issue-and-feedback/admin/{id}/",
    value: "Issue and feedback updated by admin",
    method: "PATCH",
  },
  {
    label: "/api/v1/client/payment/initiate/",
    value: "Payment initiated",
    method: "POST",
  },
  {
    label: "/api/v1/client/payment/success/",
    value: "Payment success processed",
    method: "POST",
  },
  {
    label: "/api/v1/client/payment/verify/",
    value: "Payment verified",
    method: "POST",
  },
  {
    label: "/api/v1/client/redemption/calculate/",
    value: "Redemption calculated",
    method: "POST",
  },
  {
    label: "/api/v1/client/redemption/confirm/",
    value: "Redemption confirmed",
    method: "POST",
  },
  {
    label: "/api/v1/client/redemption/new/calculate/",
    value: "New redemption calculated",
    method: "POST",
  },
  {
    label: "/api/v1/client/redemption/new/confirm/",
    value: "New redemption confirmed",
    method: "POST",
  },
  {
    label: "/api/v1/client/sip-amendment/entry/",
    value: "SIP amendment entry created",
    method: "POST",
  },
  {
    label: "/api/v1/client/sip-cancellation/entry/",
    value: "SIP cancellation entry created",
    method: "POST",
  },
  {
    label: "/api/v1/client/sip-registration/create/",
    value: "SIP registration created",
    method: "POST",
  },
  {
    label: "/api/v1/client/unit-purchase/create/",
    value: "Unit purchase created",
    method: "POST",
  },
  {
    label: "/api/v1/client/unit-purchase/new/create/",
    value: "New unit purchase created",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/bank-account-correction-entry/",
    value: "Bank account correction entry created",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/bank-account-correction-posting/approve/",
    value: "Bank account correction posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/bank-account-correction-posting/reject/",
    value: "Bank account correction posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/boid-correction-entry/",
    value: "BOID correction entry created",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/boid-correction-posting/approve/",
    value: "BOID correction posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/boid-correction-posting/reject/",
    value: "BOID correction posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/holder_management/update-share-holder-details/",
    value: "Share holder details updated",
    method: "PUT",
  },
  {
    label: "/api/v1/holder_management/update-share-holder-details/",
    value: "Share holder details partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/payment/manual/up/create/",
    value: "Manual UP payment created",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-amendment-entry/",
    value: "SIP amendment entry created",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-amendment-posting/approve/",
    value: "SIP amendment posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-amendment-posting/reject/",
    value: "SIP amendment posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-cancellation-entry/",
    value: "SIP cancellation entry created",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-cancellation-posting/approve/",
    value: "SIP cancellation posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-cancellation-posting/reject/",
    value: "SIP cancellation posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-payment-entry/",
    value: "SIP payment entry created",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-payment-posting/approve/",
    value: "SIP payment posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-payment-posting/reject/",
    value: "SIP payment posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-registration-entry/",
    value: "SIP registration entry created",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-registration-posting/approve/",
    value: "SIP registration posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/sip_management/sip-registration-posting/reject/",
    value: "SIP registration posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/admin_create/",
    value: "Unit purchase created by admin",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/authorize/",
    value: "Unit purchase authorized",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/bulk-approve-pending-settlement/",
    value: "Pending settlements bulk approved",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/bulk-approve-redemption-settlement/",
    value: "Redemption settlements bulk approved",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/bulk-reject-redemption-settlement/",
    value: "Redemption settlements bulk rejected",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/capital-gain-tax/",
    value: "Capital gain tax created",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/capital-gain-tax/{id}",
    value: "Capital gain tax updated",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/capital-gain-tax/{id}",
    value: "Capital gain tax partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/unit-purchase/capital-gain-tax/{id}",
    value: "Capital gain tax deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/unit-purchase/create_licensed_depository_view/",
    value: "Licensed depository view created",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/exit-load/",
    value: "Exit load created",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/exit-load/{id}/",
    value: "Exit load updated",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/exit-load/{id}/",
    value: "Exit load partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/unit-purchase/exit-load/{id}/",
    value: "Exit load deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/unit-purchase/other-tax/",
    value: "Other tax created",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/other-tax/{id}",
    value: "Other tax updated",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/other-tax/{id}",
    value: "Other tax partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/unit-purchase/other-tax/{id}",
    value: "Other tax deleted",
    method: "DELETE",
  },
  {
    label: "/api/v1/unit-purchase/reject/",
    value: "Unit purchase rejected",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/total-redemption-details-list-approve/",
    value: "Total redemption details list approved",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/total-redemption-details-list-approve/",
    value: "Total redemption details list partially approved",
    method: "PATCH",
  },
  {
    label: "/api/v1/unit-purchase/total-redemption-details-list-reject/",
    value: "Total redemption details list rejected",
    method: "PUT",
  },
  {
    label: "/api/v1/unit-purchase/total-redemption-details-list-reject/",
    value: "Total redemption details list partially rejected",
    method: "PATCH",
  },
  {
    label: "/api/v1/unit-purchase/total-redemption-details-remarks/",
    value: "Total redemption details remarks created",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/total-redemption-details/",
    value: "Total redemption details created",
    method: "POST",
  },
  {
    label: "/api/v1/unit-purchase/update/{id}/",
    value: "Unit purchase updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/up_management/redemption-entry-posting/",
    value: "Redemption entry posted",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/redemption-entry-posting/reject/",
    value: "Redemption entry posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/redemption-settlement-entry/",
    value: "Redemption settlement entry created",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/redemption-settlement-posting/",
    value: "Redemption settlement posted",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/redemption-settlement-posting/reject/",
    value: "Redemption settlement posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/unit-purchase-entry/",
    value: "Unit purchase entry created",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/unit-purchase-posting/approve/",
    value: "Unit purchase posting approved",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/unit-purchase-posting/reject/",
    value: "Unit purchase posting rejected",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/unit-redemption-entry/",
    value: "Unit redemption entry created",
    method: "POST",
  },
  {
    label: "/api/v1/up_management/unit-redemption-entry/confirm/",
    value: "Unit redemption entry confirmed",
    method: "POST",
  },
  {
    label: "/api/v1/capital-gain-tax/",
    value: "Capital gain tax created",
    method: "POST",
  },
  {
    label: "/api/v1/capital-gain-tax/{id}/",
    value: "Capital gain tax updated",
    method: "PUT",
  },
  {
    label: "/api/v1/capital-gain-tax/{id}/",
    value: "Capital gain tax partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/capital-gain-tax/{id}/",
    value: "Capital gain tax deleted",
    method: "DELETE",
  },
  { label: "/api/v1/exit-load/", value: "Exit load created", method: "POST" },
  {
    label: "/api/v1/exit-load/{id}/",
    value: "Exit load updated",
    method: "PUT",
  },
  {
    label: "/api/v1/exit-load/{id}/",
    value: "Exit load partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/exit-load/{id}/",
    value: "Exit load deleted",
    method: "DELETE",
  },
  { label: "/api/v1/other-tax/", value: "Other tax created", method: "POST" },
  {
    label: "/api/v1/other-tax/{id}/",
    value: "Other tax updated",
    method: "PUT",
  },
  {
    label: "/api/v1/other-tax/{id}/",
    value: "Other tax partially updated",
    method: "PATCH",
  },
  {
    label: "/api/v1/other-tax/{id}/",
    value: "Other tax deleted",
    method: "DELETE",
  },
];

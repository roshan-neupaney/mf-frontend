
export const pathFinder = (name: string) => {
  return name?.match("Fixed Deposit") ? "fixed-deposit" 
         : name?.match("Stock Transaction") ? "stock-transactions" 
         : name?.match("IPO") ? "ipo-fpo-rightshare" 
         : name?.match("Auction") ? "corporate-auction" 
         : name?.match("Interest Collection") ? "interest-collection" 
         : name?.match("Dividened") ? "dividend"
         : name?.match("Stock Transfer") ? "transfer-stock"
         : name?.match("Journal Entries") ? "journal-voucher"
         : "/";
};

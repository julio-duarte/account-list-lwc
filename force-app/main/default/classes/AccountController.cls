public with sharing class AccountController {
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts(){
        return [SELECT Id, Name, AccountNumber FROM Account ORDER BY CreatedDate DESC LIMIT 50];
    }

    @AuraEnabled
    public static Account createAccount(String name, String acctNumber){
        Account a = new Account(Name = name);
        if(acctNumber != null && acctNumber.trim().length() > 0) a.AccountNumber = acctNumber;
        insert a;
        return a;
    }
}

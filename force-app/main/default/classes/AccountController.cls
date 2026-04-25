public with sharing class AccountController {
    public class AccountPage {
        @AuraEnabled public List<Account> accounts;
        @AuraEnabled public Integer totalSize;
        public AccountPage(List<Account> a, Integer t){ accounts = a; totalSize = t; }
    }

    @AuraEnabled(cacheable=false)
    public static AccountPage getAccounts(Integer pageSize, Integer pageNumber){
        if(pageSize == null || pageSize <= 0) pageSize = 10;
        if(pageNumber == null || pageNumber < 0) pageNumber = 0;
        Integer offset = pageNumber * pageSize;
        List<Account> accts = [SELECT Id, Name, AccountNumber FROM Account ORDER BY CreatedDate DESC LIMIT :pageSize OFFSET :offset];
        Integer total = ([SELECT count() FROM Account]);
        return new AccountPage(accts, total);
    }

    @AuraEnabled(cacheable=false)
    public static Account getAccountById(Id recordId){
        if(recordId == null) return null;
        return [SELECT Id, Name, AccountNumber FROM Account WHERE Id = :recordId LIMIT 1];
    }

    @AuraEnabled
    public static Account createAccount(String name, String acctNumber){
        Account a = new Account(Name = name);
        if(acctNumber != null && acctNumber.trim().length() > 0) a.AccountNumber = acctNumber;
        insert a;
        return a;
    }

    @AuraEnabled
    public static Account updateAccount(Id recordId, String name, String acctNumber){
        if(recordId == null) throw new AuraHandledException('Id é obrigatório');
        Account a = new Account(Id = recordId, Name = name);
        if(acctNumber != null) a.AccountNumber = acctNumber;
        update a;
        return [SELECT Id, Name, AccountNumber FROM Account WHERE Id = :recordId LIMIT 1];
    }

    @AuraEnabled
    public static void deleteAccount(Id recordId){
        if(recordId == null) throw new AuraHandledException('Id é obrigatório');
        try{
            delete new Account(Id = recordId);
        } catch(Exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }
}

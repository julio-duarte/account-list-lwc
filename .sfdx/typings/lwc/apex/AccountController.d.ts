declare module "@salesforce/apex/AccountController.getAccounts" {
  export default function getAccounts(param: {pageSize: any, pageNumber: any}): Promise<any>;
}
declare module "@salesforce/apex/AccountController.getAccountById" {
  export default function getAccountById(param: {recordId: any}): Promise<any>;
}
declare module "@salesforce/apex/AccountController.createAccount" {
  export default function createAccount(param: {name: any, acctNumber: any}): Promise<any>;
}
declare module "@salesforce/apex/AccountController.updateAccount" {
  export default function updateAccount(param: {recordId: any, name: any, acctNumber: any}): Promise<any>;
}
declare module "@salesforce/apex/AccountController.deleteAccount" {
  export default function deleteAccount(param: {recordId: any}): Promise<any>;
}

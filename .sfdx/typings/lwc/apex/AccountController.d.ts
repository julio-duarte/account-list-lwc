declare module "@salesforce/apex/AccountController.getAccounts" {
  export default function getAccounts(): Promise<any>;
}
declare module "@salesforce/apex/AccountController.createAccount" {
  export default function createAccount(param: {name: any, acctNumber: any}): Promise<any>;
}

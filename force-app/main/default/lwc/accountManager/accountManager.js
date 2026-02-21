import { LightningElement, track, wire } from 'lwc';
import getAccounts from '@salesforce/apex/AccountController.getAccounts';
import createAccount from '@salesforce/apex/AccountController.createAccount';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

export default class AccountManager extends LightningElement {
    @track isModalOpen = false;
    @track name = '';
    @track number = '';
    accounts = {};
    wiredAccountsResult;

    @wire(getAccounts)
    wiredAccounts(result){
        this.wiredAccountsResult = result;
        if(result.data){
            this.accounts = { data: result.data };
        } else if(result.error){
            this.accounts = { error: result.error };
        }
    }

    openModal(){
        this.isModalOpen = true;
    }

    closeModal(){
        this.isModalOpen = false;
        this.name = '';
        this.number = '';
    }

    handleNameChange(event){
        this.name = event.target.value;
    }

    handleNumberChange(event){
        this.number = event.target.value;
    }

    saveAccount(){
        if(!this.name || this.name.trim().length === 0){
            this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: 'Nome é obrigatório', variant: 'error' }));
            return;
        }
        createAccount({ name: this.name, number: this.number })
            .then(() => {
                this.dispatchEvent(new ShowToastEvent({ title: 'Sucesso', message: 'Cliente criado', variant: 'success' }));
                this.closeModal();
                return refreshApex(this.wiredAccountsResult);
            })
            .catch(error => {
                const msg = (error && error.body && error.body.message) ? error.body.message : (error.message || 'Erro desconhecido');
                this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: msg, variant: 'error' }));
            });
    }
}

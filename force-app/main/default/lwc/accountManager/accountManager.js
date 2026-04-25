import { LightningElement, track } from 'lwc';
import getAccounts from '@salesforce/apex/AccountController.getAccounts';
import createAccount from '@salesforce/apex/AccountController.createAccount';
import getAccountById from '@salesforce/apex/AccountController.getAccountById';
import updateAccount from '@salesforce/apex/AccountController.updateAccount';
import deleteAccount from '@salesforce/apex/AccountController.deleteAccount';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class AccountManager extends LightningElement {
    @track isModalOpen = false;
    @track isDeleteModalOpen = false;
    @track name = '';
    @track number = '';
    @track accounts = { data: [] };
    pageSize = 10;
    pageNumber = 0; // zero-based
    totalSize = 0;
    editingId = null;
    deleteId = null;

    connectedCallback(){
        this.loadPage();
    }

    loadPage(){
        getAccounts({ pageSize: this.pageSize, pageNumber: this.pageNumber })
            .then(result => {
                this.accounts = { data: result.accounts };
                this.totalSize = result.totalSize;
                const pages = Math.max(1, Math.ceil(this.totalSize / this.pageSize));
                if(this.pageNumber > pages - 1){
                    this.pageNumber = Math.max(0, pages - 1);
                    return getAccounts({ pageSize: this.pageSize, pageNumber: this.pageNumber })
                        .then(r2 => { 
                            this.accounts = { data: r2.accounts };
                            this.totalSize = r2.totalSize; 
                        });
                }
            })
            .catch(error => {
                this.accounts = { error };
                this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: 'Falha ao carregar clientes', variant: 'error' }));
            });
    }

    refreshData(){
        return Promise.resolve().then(() => this.loadPage());
    }

    get totalPages(){
        return Math.max(1, Math.ceil(this.totalSize / this.pageSize));
    }

    get pageNumberDisplay(){
        return this.pageNumber + 1;
    }

    get isFirstPage(){
        return this.pageNumber === 0;
    }

    get isLastPage(){
        return this.pageNumber >= (this.totalPages - 1);
    }

    prevPage(){
        if(this.pageNumber > 0){
            this.pageNumber -= 1;
            this.loadPage();
        }
    }

    nextPage(){
        if(!this.isLastPage){
            this.pageNumber += 1;
            this.loadPage();
        }
    }

    openModal(){
        this.editingId = null;
        this.name = '';
        this.number = '';
        this.isModalOpen = true;
    }

    closeModal(){
        this.isModalOpen = false;
        this.editingId = null;
        this.name = '';
        this.number = '';
    }

    handleNameChange(event){
        this.name = event.target.value;
    }

    handleNumberChange(event){
        this.number = event.target.value;
    }

    handleEditClick(event){
        const id = event.currentTarget.dataset.id;
        if(!id) return;
        this.editingId = id;
        getAccountById({ recordId: id })
            .then(acct => {
                this.name = acct.Name;
                this.number = acct.AccountNumber;
                this.isModalOpen = true;
            })
            .catch(error => {
                this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: 'Falha ao carregar registro', variant: 'error' }));
            });
    }

    handleDeleteClick(event){
        const id = event.currentTarget.dataset.id;
        if(!id) return;
        this.deleteId = id;
        this.isDeleteModalOpen = true;
    }

    confirmDelete(){
        if(!this.deleteId) return;
        deleteAccount({ recordId: this.deleteId })
            .then(() => {
                this.dispatchEvent(new ShowToastEvent({ title: 'Sucesso', message: 'Cliente excluído', variant: 'success' }));
                this.isDeleteModalOpen = false;
                this.deleteId = null;
                this.refreshData().catch(err => console.error('Erro ao recarregar:', err));
            })
            .catch(error => {
                const msg = (error && error.body && error.body.message) ? error.body.message : (error.message || 'Erro desconhecido');
                this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: msg, variant: 'error' }));
                this.isDeleteModalOpen = false;
                this.deleteId = null;
            });
    }

    cancelDelete(){
        this.isDeleteModalOpen = false;
        this.deleteId = null;
    }

    saveAccount(){
        if(!this.name || this.name.trim().length === 0){
            this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: 'Nome é obrigatório', variant: 'error' }));
            return;
        }

        if(this.editingId){
            updateAccount({ recordId: this.editingId, name: this.name, acctNumber: this.number })
                .then(() => {
                    this.dispatchEvent(new ShowToastEvent({ title: 'Sucesso', message: 'Cliente atualizado', variant: 'success' }));
                    this.closeModal();
                    this.refreshData().catch(err => console.error('Erro ao recarregar:', err));
                })
                .catch(error => {
                    const msg = (error && error.body && error.body.message) ? error.body.message : (error.message || 'Erro desconhecido');
                    this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: msg, variant: 'error' }));
                });
        } else {
            createAccount({ name: this.name, acctNumber: this.number })
                .then(() => {
                    this.dispatchEvent(new ShowToastEvent({ title: 'Sucesso', message: 'Cliente criado', variant: 'success' }));
                    this.closeModal();
                    this.pageNumber = 0;
                    this.refreshData().catch(err => console.error('Erro ao recarregar:', err));
                })
                .catch(error => {
                    const msg = (error && error.body && error.body.message) ? error.body.message : (error.message || 'Erro desconhecido');
                    this.dispatchEvent(new ShowToastEvent({ title: 'Erro', message: msg, variant: 'error' }));
                });
        }
    }
}

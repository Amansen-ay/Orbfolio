export interface User{
    id:string,
    firstName:string,
    lastName:string,
    email:string,
    passwordHash:string,
    username?:string,
    displayName?:string,
    bio?:string,
    avatar?:string,
    country?:string,
    state?:string,
    dateOfBirth?:Date,
    /** Public page visible to everyone. Missing (older accounts) means public. */
    isPublic?:boolean,
    createdAt: Date,
    updatedAt:Date
}
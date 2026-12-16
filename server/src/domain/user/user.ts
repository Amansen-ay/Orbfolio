import type { UserAppearance } from "./appearance.js";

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
    /** Template and colors of the public page. Missing means the defaults. */
    appearance?:UserAppearance,
    createdAt: Date,
    updatedAt:Date
}
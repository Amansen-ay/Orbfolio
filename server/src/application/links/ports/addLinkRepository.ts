import {Link} from '../../../domain/links/link.js';
import {ReorderLinksInput} from '../reoerderLinksInput.js';
export interface AddLinkRepository{
    countByUserId(userId:string):Promise<number>;
    getNextOrder(userId:string):Promise<number>;
    findLinksByUserId(userId:string):Promise<Link[]>;
    findLinkById(id:string):Promise<Link|null>;
    updateLink(link:Link):Promise<Link>;
    /** Stop highlighting every link of the user except `exceptId` (one highlighted link per page). */
    clearHighlight(userId: string, exceptId: string): Promise<void>;
    save(link:Link):Promise<Link>;
    deleteLink(id:string):Promise<void>;
    /** Remove every link a user has, when their account is deleted. */
    deleteByUserId(userId:string):Promise<void>;
    reorderLinks(links:{
        id:string,
        order:number
    }[]):Promise<void>;
}
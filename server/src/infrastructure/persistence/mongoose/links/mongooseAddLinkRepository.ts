import { AddLinkRepository } from '../../../../application/links/ports/addLinkRepository.js';
import LinkModel from './linkModel.js';
import { Link } from '../../../../domain/links/link.js';

export class mongooseAddLinkRepository implements AddLinkRepository {

    async countByUserId(userId: string): Promise<number> {
        const totalLinks = await LinkModel.countDocuments({ userId });
        return totalLinks
    }
    async getNextOrder(userId: string): Promise<number> {

        const lastLink = await LinkModel.findOne({ userId }).sort({ order: -1 });

        if (!lastLink) {
            return 1
        }
        return lastLink.order + 1;
    }
    async save(link: Link): Promise<Link> {
        const savedLink = await LinkModel.create(link);
        return savedLink;
    }
    async findLinksByUserId(userId: string): Promise<Link[]> {

        const allLinks = await LinkModel.find({ userId }).sort({ order: 1 });
        return allLinks
    }
    async findLinkById(id: string): Promise<Link | null> {

        // Plain object: callers change fields and hand it back to updateLink.
        const link = await LinkModel.findOne({ id }).lean<Link>()

        if (!link) {
            return null
        }

        return link
    }
    async updateLink(link: Link): Promise<Link> {

        // Cleared optional fields are removed from the document rather than left behind.
        const unset: Record<string, 1> = {};
        for (const key of ["layout", "thumbnail", "size", "highlight"] as const) {
            if (link[key] === undefined) unset[key] = 1;
        }
        const set = Object.fromEntries(
            Object.entries(link).filter(([key, value]) => value !== undefined && key !== "_id" && key !== "__v")
        );
        const updatedLink = await LinkModel.findOneAndUpdate(
            { id: link.id },
            { $set: set, ...(Object.keys(unset).length > 0 && { $unset: unset }) },
            { new: true }
        );
        if (!updatedLink) {
            throw new Error("Link not found");
        }

        return updatedLink
    }
    async clearHighlight(userId: string, exceptId: string): Promise<void> {
        await LinkModel.updateMany({ userId, id: { $ne: exceptId }, highlight: true }, { $unset: { highlight: 1 } });
    }
    async deleteLink(id:string):Promise<void>{
        await LinkModel.findOneAndDelete({id})
    }
    async deleteByUserId(userId:string):Promise<void>{
        await LinkModel.deleteMany({userId})
    }
    async reorderLinks(links:{id:string,order:number}[]):Promise<void>{
        const operations = links.map(link=>({
            updateOne:{
                filter:{
                    id:link.id
                },
                update:{
                    order:link.order,
                    updatedAt:new Date()
                }
            }
        }))
        
        await LinkModel.bulkWrite(operations)
    }
}
/** Keeps copies of pictures from other sites (link previews) so the page never hotlinks unknown hosts. */
export interface ImageStore {
    /** Copies a public https image and resolves to the stored copy's https URL. */
    importRemote(url: string): Promise<string>;
}

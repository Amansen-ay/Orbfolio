/** Finds how long a YouTube or Vimeo video is, in seconds. Undefined when the provider doesn't say. */
export interface VideoLengthLookup {
    lengthOf(videoUrl: string): Promise<number | undefined>;
}

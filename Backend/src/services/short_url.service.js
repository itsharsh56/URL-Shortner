import { generateNanoId } from "../utils/helper.js";
import { getCustomShortUrl, saveShortUrl } from "../dao/short_url.js"
import {
    BadRequestError,
    ConflictError
} from "../utils/errorHandler.js";

export const createShortUrlWithoutUser = async (url) => {
    const shortUrl = await generateNanoId(7);
    if (!shortUrl) throw new Error("Short URL not generated");
    await saveShortUrl(shortUrl, url);
    return shortUrl;

};

export const createShortUrlWithUser = async (url,userId,slug=null) => {
    if (slug && (
    typeof slug !== "string" ||
    !/^[a-zA-Z0-9_-]{3,50}$/.test(slug)
)) {
    throw new BadRequestError(
        "Custom URL must contain 3-50 letters, numbers, hyphens or underscores"
    )
}
    const shortUrl = slug || generateNanoId(7)
    const exists = await getCustomShortUrl(slug)
    if (exists) {
    throw new ConflictError("This custom URL already exists")
}

    await saveShortUrl(shortUrl,url,userId)
    return shortUrl
}
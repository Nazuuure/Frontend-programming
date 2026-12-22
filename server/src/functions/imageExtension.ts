export function imageExtension(bytes: Buffer, mime: string) {
    if (mime === 'image/png' && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
    if (mime === 'image/jpeg' && bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
    if (mime === 'image/gif' && /^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6))) return 'gif';
    if (
        mime === 'image/webp' &&
        bytes.toString('ascii', 0, 4) === 'RIFF' &&
        bytes.toString('ascii', 8, 12) === 'WEBP'
    )
        return 'webp';
    return null;
}

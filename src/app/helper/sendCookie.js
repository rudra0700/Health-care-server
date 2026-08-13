export const sendCookie = (res, tokenType, token, maxAge) => {
    res.cookie(tokenType, token, {
        secure: true,
        httpOnly: true,
        sameSite: "none",
        maxAge: maxAge,
    });
};

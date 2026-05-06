type TokenAccessor = () => string | null;

let tokenAccessor: TokenAccessor = () => sessionStorage.getItem("asgardeo_token");

export const setTokenAccessor = (accessor: TokenAccessor) => {
	tokenAccessor = accessor;
};

export const getToken = () => tokenAccessor();

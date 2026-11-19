import { useContext } from "react";
import { BrandCtx } from "../context/BrandContext.jsx";

// Split from BrandContext.jsx (which exports the <BrandProvider>
// component) so that file only exports a component — mixing a component
// export with a hook export in one file breaks React Fast Refresh.
export const useBrand = () => useContext(BrandCtx);

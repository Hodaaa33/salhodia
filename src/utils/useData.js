import { useEffect, useState } from "react";

// Loads data from an api.js function and gives it back to a component.
// Returns null while loading.
//   const brands = useData(getBrands);
export function useData(loader, deps = []) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let stillHere = true;
    loader().then((result) => {
      if (stillHere) setData(result);
    });
    return () => {
      stillHere = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return data;
}

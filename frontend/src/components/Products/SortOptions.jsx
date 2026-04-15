import React from 'react';
import { useSearchParams } from 'react-router-dom';

const SortOptions = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const handleSortChange = (e) => {
        const sortBy = e.target.value;

        if (sortBy) {
            searchParams.set("sortBy", sortBy);
        } else {
            searchParams.delete("sortBy"); // cleaner URL
        }

        setSearchParams(searchParams);
    };

    return (
        <div className="mb-4 flex items-center justify-end">
            <select
                id="sort"
                onChange={handleSortChange}
                value={searchParams.get("sortBy") || ""}  // ✅ FIX HERE
                className="border p-2 rounded-md focus:outline-none"
            >
                <option value="">Default</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="popularity">Popularity</option>
            </select>
        </div>
    );
};

export default SortOptions;
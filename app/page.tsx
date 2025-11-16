"use client";
import { useEffect, useState, useMemo } from "react";

type Pledger = {
  address: string;
  ens: string | null;
  timestamp: number;
  txHash: string;
};

type SortField = "address" | "timestamp" | null;
type SortDirection = "asc" | "desc";

export default function Home() {
  const [pledgers, setPledgers] = useState<Pledger[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  useEffect(() => {
    fetchPledgers();
  }, []);

  const fetchPledgers = async () => {
    try {
      const res = await fetch("/api/pledges");
      const data = await res.json();
      setPledgers(data);
    } catch (error) {
      console.error("Error fetching pledgers:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSorted = useMemo(() => {
    let filtered = pledgers;

    // Filter by search term
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = pledgers.filter(
        (p) =>
          p.address.toLowerCase().includes(searchLower) ||
          (p.ens && p.ens.toLowerCase().includes(searchLower))
      );
    }

    // Sort
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        let aVal: string | number;
        let bVal: string | number;

        if (sortField === "address") {
          aVal = (a.ens || a.address).toLowerCase();
          bVal = (b.ens || b.address).toLowerCase();
        } else {
          aVal = a.timestamp;
          bVal = b.timestamp;
        }

        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [pledgers, search, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const getEtherscanLink = (txHash: string) => {
    return `https://etherscan.io/tx/${txHash}`;
  };

  if (loading) {
    return (
      <div className="container">
        <p>Loading pledgers...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>We Are Trustless</h1>
      <p className="subtitle">Tracking all addresses that signed the Trustless Manifesto</p>

      <div className="search-container">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by address or ENS name..."
          className="search-input"
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort("address")} className="sortable">
                Address / ENS
                {sortField === "address" && (
                  <span>{sortDirection === "asc" ? " ↑" : " ↓"}</span>
                )}
              </th>
              <th onClick={() => handleSort("timestamp")} className="sortable">
                Pledge Time
                {sortField === "timestamp" && (
                  <span>{sortDirection === "asc" ? " ↑" : " ↓"}</span>
                )}
              </th>
              <th>Transaction</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={3} className="empty">
                  {search ? "No pledgers found matching your search" : "No pledgers found"}
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((pledger) => (
                <tr key={pledger.address}>
                  <td>
                    {pledger.ens || formatAddress(pledger.address)}
                  </td>
                  <td>{formatTimestamp(pledger.timestamp)}</td>
                  <td>
                    <a
                      href={getEtherscanLink(pledger.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="etherscan-link"
                    >
                      View on Etherscan
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="count">
          Showing {filteredAndSorted.length} of {pledgers.length} pledgers
        </div>
      </div>

      <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 40px auto;
          padding: 20px;
        }
        h1 {
          text-align: center;
          color: #333;
          margin-bottom: 8px;
        }
        .subtitle {
          text-align: center;
          color: #666;
          margin-bottom: 24px;
        }
        .search-container {
          margin-bottom: 24px;
        }
        .search-input {
          width: 100%;
          padding: 12px;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 16px;
        }
        .table-container {
          overflow-x: auto;
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          background: #fff;
        }
        thead {
          background: #f5f5f5;
        }
        th {
          padding: 12px;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid #ddd;
        }
        .sortable {
          cursor: pointer;
          user-select: none;
        }
        .sortable:hover {
          background: #e9e9e9;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #eee;
        }
        tr:hover {
          background: #f9f9f9;
        }
        .empty {
          text-align: center;
          color: #999;
          padding: 40px;
        }
        .etherscan-link {
          color: #007bff;
          text-decoration: none;
        }
        .etherscan-link:hover {
          text-decoration: underline;
        }
        .count {
          padding: 12px;
          background: #f5f5f5;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}


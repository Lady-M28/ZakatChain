import { useEffect, useState } from "react";
import { ethers } from "ethers";
import "./App.css";

import tokenABI from "./contracts/tokenABI.json";
import donationABI from "./contracts/donationABI.json";

const TOKEN_ADDRESS = "0x9511C886f36DF6D1D19Bb74bFe1F8CDFc19F468c";
const DONATION_ADDRESS = "0xc1c5d310c0DCF06F6B785fA8e9b9d29e63dc05A7";

function App() {
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const [balance, setBalance] = useState("0");
  const [totalDonated, setTotalDonated] = useState("0");

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  const [transactions, setTransactions] = useState([]);

  async function connectWallet() {
    try {
      if (!window.ethereum) {
        setPopupMessage("Please install MetaMask");
        setShowPopup(true);
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setAccount(accounts[0]);

      await loadWalletData(accounts[0]);
    } catch (error) {
      console.error(error);
    }
  }

  async function loadWalletData(walletAddress) {
    const provider = new ethers.BrowserProvider(window.ethereum);

    const tokenContract = new ethers.Contract(
      TOKEN_ADDRESS,
      tokenABI,
      provider
    );

    const balance = await tokenContract.balanceOf(walletAddress);

    setBalance(ethers.formatUnits(balance, 18));
  }

  async function donate() {
    try {
      setLoading(true);

      const provider = new ethers.BrowserProvider(window.ethereum);

      const signer = await provider.getSigner();

      const tokenContract = new ethers.Contract(
        TOKEN_ADDRESS,
        tokenABI,
        signer
      );

      const donationContract = new ethers.Contract(
        DONATION_ADDRESS,
        donationABI,
        signer
      );

      const parsedAmount = ethers.parseUnits(amount, 18);

      // APPROVE
      setPopupMessage("Waiting for approval...");
      setShowPopup(true);

      const approveTx = await tokenContract.approve(
        DONATION_ADDRESS,
        parsedAmount
      );

      await approveTx.wait();

      // DONATE
      setPopupMessage("Processing donation...");

      const donateTx = await donationContract.donate(parsedAmount);

      await donateTx.wait();

      // UPDATE UI
      const newTransaction = {
        address: account,
        amount: amount,
        hash: donateTx.hash,
      };

      setTransactions((prev) => [newTransaction, ...prev]);

      setTotalDonated(
        (parseFloat(totalDonated) + parseFloat(amount)).toString()
      );

      await loadWalletData(account);

      setPopupMessage("Donation successful!");

      setAmount("");
    } catch (error) {
      console.error(error);

      setPopupMessage("Transaction failed");
      setShowPopup(true);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (account) {
      loadWalletData(account);
    }
  }, [account]);

  return (
    <div className="app">

      <div className="background-glow"></div>

      <div className="container">

        {/* HERO */}
        <div className="hero-section">
          <h1>🕌 Zakat Donation dApp</h1>

          <p>
            Transparent Islamic charity powered by Ethereum blockchain
          </p>

          <button className="connect-btn" onClick={connectWallet}>
            {account ? "Wallet Connected" : "Connect Wallet"}
          </button>
        </div>

        {/* STATS */}
        <div className="stats-grid">

          <div className="stat-card">
            <h3>Total Donations</h3>
            <p>{totalDonated} ZKT</p>
          </div>

          <div className="stat-card">
            <h3>Your Balance</h3>
            <p>{parseFloat(balance).toFixed(2)} ZKT</p>
          </div>

          <div className="stat-card">
            <h3>Network</h3>
            <p>Sepolia</p>
          </div>

          <div className="stat-card">
            <h3>Status</h3>
            <p>{account ? "Connected" : "Disconnected"}</p>
          </div>

        </div>

        {/* WALLET */}
        {account && (
          <div className="wallet-box">
            <span>Connected Wallet</span>

            <p>{account}</p>
          </div>
        )}

        {/* DONATION */}
        <div className="donation-card">

          <h2>Make a Donation</h2>

          <input
            type="text"
            placeholder="Enter amount in ZKT"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <button
            className="donate-btn"
            onClick={donate}
            disabled={loading}
          >
            {loading ? "Processing..." : "Donate Now"}
          </button>

        </div>

        {/* HISTORY */}
        <div className="history-card">

          <h2>Recent Donations</h2>

          {transactions.length === 0 ? (
            <p className="empty">
              No donations yet
            </p>
          ) : (
            transactions.map((tx, index) => (
              <div className="tx-card" key={index}>

                <div>
                  <span>Donor</span>
                  <p>
                    {tx.address.slice(0, 6)}...
                    {tx.address.slice(-4)}
                  </p>
                </div>

                <div>
                  <span>Amount</span>
                  <p>{tx.amount} ZKT</p>
                </div>

                <a
                  href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View
                </a>

              </div>
            ))
          )}

        </div>

        {/* FOOTER */}
        <div className="footer">
          Built with Solidity • Hardhat • React • ethers.js • MetaMask
        </div>

      </div>

      {/* POPUP */}
      {showPopup && (
        <div className="popup-overlay">

          <div className="popup">

            <h2>{popupMessage}</h2>

            <button onClick={() => setShowPopup(false)}>
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;
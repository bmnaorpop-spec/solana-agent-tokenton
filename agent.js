const { Connection, PublicKey, LAMPORTS_PER_SOL, Keypair } = require('@solana/web3.js');
const axios = require('axios');

class SolanaAgent {
    constructor(rpcUrl = 'https://api.mainnet-beta.solana.com') {
        this.connection = new Connection(rpcUrl, 'confirmed');
    }

    async getBalance(address) {
        const publicKey = new PublicKey(address);
        const balance = await this.connection.getBalance(publicKey);
        return balance / LAMPORTS_PER_SOL;
    }

    async getTokenPrice(tokenId) {
        // Using Jupiter API for price data as it's common on Solana
        try {
            const response = await axios.get(`https://api.jup.ag/price/v2?ids=${tokenId}`);
            return response.data.data[tokenId]?.price;
        } catch (error) {
            console.error('Error fetching price:', error.message);
            return null;
        }
    }

    async analyzeToken(address) {
        const price = await this.getTokenPrice(address);
        // Basic analysis logic to be expanded
        return {
            address,
            price,
            status: price ? 'Active' : 'Unknown',
            recommendation: price ? 'Monitor' : 'Insufficient Data'
        };
    }
}

module.exports = SolanaAgent;

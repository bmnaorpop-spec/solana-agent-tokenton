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

    async getPortfolio(address) {
        const publicKey = new PublicKey(address);
        const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(publicKey, {
            programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
        });
        
        return tokenAccounts.value.map(account => ({
            mint: account.account.data.parsed.info.mint,
            amount: account.account.data.parsed.info.tokenAmount.uiAmount
        }));
    }

    async checkSecurity(mintAddress) {
        try {
            const mintInfo = await this.connection.getParsedAccountInfo(new PublicKey(mintAddress));
            const data = mintInfo.value?.data?.parsed?.info;
            
            return {
                mintAddress,
                mintAuthority: data?.mintAuthority || 'None (Safe)',
                freezeAuthority: data?.freezeAuthority || 'None (Safe)',
                isRugPotential: !!data?.mintAuthority || !!data?.freezeAuthority
            };
        } catch (error) {
            return { error: 'Failed to fetch mint data' };
        }
    }

    async executeTrade(params) {
        // This is a placeholder for Jupiter Swap integration
        // In a production agent, this would sign and send a transaction
        console.log('Trade Intent Detected:', params);
        return { status: 'Pending', message: 'Ready for transaction signing' };
    }
}

module.exports = SolanaAgent;

use anchor_lang::prelude::*;

declare_id!("37JW2t6WjSQmTGMuaJ1dJsDjvtEbxiWuCHvr2vAWnQ78");

#[program]
pub mod private_transfers {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Pool and Vault initialized");
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(
        init,
        payer = signer,
        space = 8 + 10 * 32 + 8, // discriminator + 10 roots (32 bytes) + index (u64)
        seeds = [b"pool"],
        bump
    )]
    pub pool: Account<'info, Pool>,

    #[account(
        seeds = [b"vault"],
        bump
    )]
    /// CHECK: Vault PDA to hold SOL deposits
    pub vault: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}

#[account]
pub struct Pool {
    pub roots: [[u8; 32]; 10],
    pub current_index: u64,
}

#[account]
pub struct NullifierSet {
    pub is_used: bool,
}

use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("37JW2t6WjSQmTGMuaJ1dJsDjvtEbxiWuCHvr2vAWnQ78");

#[program]
pub mod private_transfers {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Pool and Vault initialized");
        Ok(())
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64, commitment: [u8; 32]) -> Result<()> {
        // Transfer SOL from user to vault
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.signer.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        system_program::transfer(cpi_context, amount)?;

        // Append commitment to the merkle pool (simplified ring buffer)
        let pool = &mut ctx.accounts.pool;
        let index = (pool.current_index % 10) as usize;
        pool.roots[index] = commitment;
        pool.current_index += 1;

        Ok(())
    }

    pub fn withdraw(
        ctx: Context<Withdraw>,
        amount: u64,
        root: [u8; 32],
        nullifier_hash: [u8; 32],
        recipient: Pubkey,
        proof: Vec<u8>,
    ) -> Result<()> {
        // Check if nullifier is already used
        require!(!ctx.accounts.nullifier_set.is_used, CustomError::NullifierAlreadyUsed);

        // CPI to Sunspot Verifier Program to verify Groth16 proof
        // Note: this assumes sunspot verifier instruction structure
        // In reality, you invoke the Sunspot program with the proof and public inputs.
        let ix = solana_program::instruction::Instruction {
            program_id: ctx.accounts.sunspot_program.key(),
            accounts: vec![],
            data: proof, // Provide proof and public inputs (root, nullifier_hash, recipient, amount)
        };
        solana_program::program::invoke(&ix, &[ctx.accounts.sunspot_program.to_account_info()])?;

        // Mark nullifier as used
        ctx.accounts.nullifier_set.is_used = true;

        // Transfer SOL from vault to recipient
        let vault_bump = ctx.bumps.vault;
        let seeds = &[b"vault".as_ref(), &[vault_bump]];
        let signer = &[&seeds[..]];

        let cpi_context = CpiContext::new_with_signer(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.vault.to_account_info(),
                to: ctx.accounts.recipient.to_account_info(),
            },
            signer,
        );
        system_program::transfer(cpi_context, amount)?;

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
        space = 8 + 10 * 32 + 8, // discriminator + 10 roots + index
        seeds = [b"pool"],
        bump
    )]
    pub pool: Account<'info, Pool>,

    #[account(
        mut,
        seeds = [b"vault"],
        bump
    )]
    /// CHECK: Vault PDA to hold SOL deposits
    pub vault: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(mut, seeds = [b"pool"], bump)]
    pub pool: Account<'info, Pool>,

    #[account(mut, seeds = [b"vault"], bump)]
    /// CHECK: Vault PDA
    pub vault: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(amount: u64, root: [u8; 32], nullifier_hash: [u8; 32])]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(
        init, 
        payer = signer, 
        space = 8 + 1, 
        seeds = [b"nullifier", nullifier_hash.as_ref()], 
        bump
    )]
    pub nullifier_set: Account<'info, NullifierSet>,

    #[account(mut, seeds = [b"vault"], bump)]
    /// CHECK: Vault PDA
    pub vault: SystemAccount<'info>,

    #[account(mut)]
    /// CHECK: The recipient of the withdrawn funds
    pub recipient: AccountInfo<'info>,

    /// CHECK: The Sunspot verifier program
    pub sunspot_program: AccountInfo<'info>,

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

#[error_code]
pub enum CustomError {
    #[msg("Nullifier has already been used")]
    NullifierAlreadyUsed,
}

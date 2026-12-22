import { Test, TestingModule } from '@nestjs/testing';
import { BalanceService } from './balance.service';
import { BlockchainServiceFactory } from '../core/blockchain/blockchain.service.factory';
import { BlockchainService } from '../core';
import BigNumber from 'bignumber.js';
import { BlockchainNetwork } from '@lib/common';

describe('BalanceService', () => {
  let service: BalanceService;
  let factory: BlockchainServiceFactory;
  let mockBlockchainService: jest.Mocked<BlockchainService>;

  beforeEach(async () => {
    mockBlockchainService = {
      getBalance: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceService,
        {
          provide: BlockchainServiceFactory,
          useValue: {
            create: jest.fn().mockReturnValue(mockBlockchainService),
          },
        },
      ],
    }).compile();

    service = module.get<BalanceService>(BalanceService);
    factory = module.get<BlockchainServiceFactory>(BlockchainServiceFactory);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getBalance', () => {
    it('should return the correct balance when API response is valid', async () => {
      mockBlockchainService.getBalance.mockResolvedValue({
        balance: new BigNumber('0.003634865693567631'),
      });

      const balance = await service.getBalance(
        BlockchainNetwork.ETHEREUM,
        '0x1234567890abcdef',
      );

      expect(balance.balance.isEqualTo('0.003634865693567631')).toBe(true);
      expect(mockBlockchainService.getBalance).toHaveBeenCalledWith(
        BlockchainNetwork.ETHEREUM,
        '0x1234567890abcdef',
      );
    });

    it('should return 0 if no balance is found', async () => {
      mockBlockchainService.getBalance.mockResolvedValue({
        balance: new BigNumber('0'),
      });

      const balance = await service.getBalance(
        BlockchainNetwork.ETHEREUM,
        '0x1234567890abcdef',
      );

      expect(balance.balance.isZero()).toBe(true);
    });

    it('should throw an error if the API call fails', async () => {
      mockBlockchainService.getBalance.mockRejectedValue(
        new Error('API Error'),
      );

      await expect(
        service.getBalance(BlockchainNetwork.ETHEREUM, '0x1234567890abcdef'),
      ).rejects.toThrow('Failed to fetch balance.');
    });
  });
});

import MongooseUserRepository from '../../infrastructure/persistence/mongoose/user/mongooseUserRepository.js';
import BcryptPasswordHasher from '../../infrastructure/security/bcryptPasswordHasher.js';
import { JwtTokenProvider } from '../../infrastructure/security/jwtTokenProvider.js';
import { LoginUser } from '../../application/user/useCases/loginUser.js';
import { RegisterUser } from '../../application/user/useCases/registerUser.js';
import {UpdateProfile} from '../../application/user/useCases/updateProfile.js';
import {GetPublicUser} from '../../application/user/useCases/getPublicUser.js';
import {GetCurrentUser} from '../../application/user/useCases/getCurrentUser.js';
import {mongooseAddLinkRepository} from '../../infrastructure/persistence/mongoose/links/mongooseAddLinkRepository.js';
import {AddLink} from '../../application/links/useCases/addLink.js';
import { ChangePassword } from '../../application/user/useCases/changePassword.js';
import { DeleteAccount } from '../../application/user/useCases/deleteAccount.js';
import { MongooseBlockRepository } from '../../infrastructure/persistence/mongoose/blocks/mongooseBlockRepository.js';
import { MongooseAnalyticsRepository } from '../../infrastructure/persistence/mongoose/analytics/mongooseAnalyticsRepository.js';


const repo = new MongooseUserRepository();
const hasher = new BcryptPasswordHasher();
export const tokenProvider = new JwtTokenProvider();
export const loginUser = new LoginUser(repo, hasher, tokenProvider);
export const registerUser = new RegisterUser(repo, hasher,tokenProvider);
export const updateProfile = new UpdateProfile(repo);
const blockRepo = new MongooseBlockRepository();
export const getpublicUser = new GetPublicUser(repo, new mongooseAddLinkRepository(), blockRepo);
export const getCurrentUser = new GetCurrentUser(repo);
export const changePassword = new ChangePassword(repo, hasher);
export const deleteAccount = new DeleteAccount(repo, new mongooseAddLinkRepository(), new MongooseAnalyticsRepository(), hasher, blockRepo);


import { UserInterface } from './../interfaces/UserInterface';
import httpStatus from 'http-status';
import { ProductInterface } from './../interfaces/ProductInterface';
import ProductRepository from "../database/repositories/ProductRepository";
import AppError from '../utilities/errors/AppError';
import CategoryProductFilters from '../interfaces/Product/CategoryProductFilters';
import { ProductsCartUser } from '../enumerators/productsCartUser';
import UserService from './UserService';

export default class ProductService {
  public static async create({ name, description, price, category, licenseType, advertiser }: ProductInterface): Promise<ProductInterface> {
    if (name.length < 5) {
      throw new AppError('Nome deve ter no mínimo 5 caracteres!', httpStatus.BAD_REQUEST);
    }

    if (description.length < 10) {
      throw new AppError('Descrição deve ter no mínimo 10 caracteres!', httpStatus.BAD_REQUEST);
    }

    if (price <= 0.00) {
      throw new AppError('Preço deve ser maior do que 0!', httpStatus.BAD_REQUEST);
    }

    const user = await UserService.getByCPF(advertiser);

    if (!user) {
      throw new AppError('Não existe nenhum usuário com esse CPF!', httpStatus.BAD_REQUEST)
    }

    const productCreated = await ProductRepository.create({
      name, 
      description, 
      price, 
      category, 
      licenseType,
      advertiser
    });
    
    return productCreated;
  }

  public static async getById(id: any, productsCartUser: number): Promise<any> {
    const product = await ProductRepository.selectOne({ _id: id });

    if (productsCartUser === ProductsCartUser.REQUIRED) {
      if (!product) {
        throw new AppError('Produto não foi encontrado', httpStatus.NOT_FOUND);
      }
    }

    const advertiser = await UserService.getByCPF(product.advertiser);

    product._doc = {
      ...product._doc,
      advertiser
    };

    return product._doc;
  }

  public static async getAll(): Promise<any> {
    const products = await ProductRepository.selectAll();

    const result = [];

    for (let key in products) {
      let product = products[key as any];
      let advertiser = await UserService.getByCPF(product.advertiser);
      
      product._doc = {
        ...product._doc,
        advertiser
      };

      result.push(product);
    }

    return result;
  }

  public static async getAllWithFilter(filter: CategoryProductFilters): Promise<any> {
    const products = await ProductRepository.selectAllWithFilter(filter);

    const result = [];

    for (let key in products) {
      const product = products[key as any];
      const advertiser = await UserService.getByCPF(product.advertiser);
      
      product._doc = {
        ...product._doc,
        advertiser
      };

      result.push(product);
    }

    return result;
  }

  public static async deleteById(id: string): Promise<any> {
    await ProductService.getById(id, ProductsCartUser.REQUIRED);
    
    await ProductRepository.deleteById(id);
    await UserService.deleteAllCartByProductId(id);

    return { message: 'Produto removido com sucesso!' };
  }

  public static async update({ id, product }: any): Promise<any> {
    await ProductRepository.update({ id, product });
    const productUpdated = await ProductService.getById(id, ProductsCartUser.REQUIRED);
    return productUpdated;
  }
}
/**
 * @file Resolver compatibility exports for Product Design asset resolution
 * @module engine/ProductDesign/resolver
 * @category engine
 * @depends engine/ProductDesign/asset-resolver
 */

export {
  createProductDesignResolver,
  createProductDesignResolver as createResolver,
} from './asset-resolver'
export type {
  ProductDesignAssetType as AssetType,
  ProductDesignResolvedAsset as ResolvedRef,
  ProductDesignResolver as Resolver,
  ProductDesignResolveResult as ResolveResult,
  ProductDesignRuntimeMaps,
  ProductDesignUnresolvedAsset as UnresolvedRef,
} from './asset-resolver'

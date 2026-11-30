declare module 'slugify' {
  interface SlugifyOptions {
    replacement?: string;
    remove?: RegExp;
    lower?: boolean;
    strict?: boolean;
    locale?: string;
    trim?: boolean;
  }

  function slugify(string: string, options?: SlugifyOptions | string): string;

  namespace slugify {
    function extend(customMap: Record<string, string>): void;
  }

  export default slugify;
}

// vite-imagetools transforms images at build time. These types describe the import queries we use.
declare module '*&as=picture' {
  const picture: import('#/shared/ui/picture.tsx').PictureSource
  export default picture
}

declare module '*&as=url' {
  const url: string
  export default url
}

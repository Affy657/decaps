const OF_AN_APP =
  /FBAN|FBAV|FB_IAB|Instagram|Snapchat|BytedanceWebview|musical_ly|LinkedInApp|; wv\)/

export const isEmbeddedBrowser = () => OF_AN_APP.test(navigator.userAgent)

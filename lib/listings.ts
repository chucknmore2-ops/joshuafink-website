// AUTO-GENERATED — Last synced: 2026-12-04T16:43:24.140Z
// Source: https://www.compass.com/agents/joshua-fink/
// Do not edit manually — run: node scripts/fetch-images.mjs

export interface Listing {
  address: string;
  city: string;
  price: number;
  beds?: number;
  baths?: number;
  sqft?: number;
  acres?: number;
  status: string;
  note?: string;
  compassUrl: string;
  imageUrl?: string;
  // Compass photo gallery for this listing, largest first. Capped at 30.
  // Absent when the sync could only confirm the hero image (imageUrl).
  photoUrls?: string[];
  // ISO timestamp of the last Compass sync that confirmed this listing.
  // Used by /listings to flag the grid as 'Verifying…' if the file goes stale.
  lastVerified?: string;
  // ISO timestamp of the first Compass sync that included this listing.
  // Preserved across later syncs. Not a list date and not a market stat.
  firstSeen?: string;
  // ISO timestamp of the last sync that changed this listing's public fields.
  // Omitted until a change after firstSeen. Not the shared listingsSyncedAt clock.
  contentUpdated?: string;
  // Open-house line copied from the Compass card when one is shown.
  openHouse?: string;
}

// Mirrors the header timestamp so server components can compute sync staleness
// without parsing comments. Updated by scripts/fetch-images.mjs each sync.
export const listingsSyncedAt = "2026-12-04T16:43:24.140Z";

export const listings: Listing[] = [
  {
    address: "201 Spartan Dr",
    city: "Nashville, TN 37211 | MLS #3634243",
    price: 424900,
    beds: 4,
    baths: 2,
    sqft: 1477,
    status: "Active",
    compassUrl: "https://www.compass.com/homedetails/201-Spartan-Dr-Nashville-TN-37211/SWBYM_pid/",
    imageUrl: "https://www.compass.com/m/37bfe266a843d12612e3bd5e519a4536f3b7b13c12e508af31a184f43409aa2c/2048x1536.webp",
    photoUrls: [
      "https://www.compass.com/m/37bfe266a843d12612e3bd5e519a4536f3b7b13c12e508af31a184f43409aa2c/2048x1536.webp",
      "https://www.compass.com/m/909c2de33c3c649127eda811e39b09bb176267fd1756ba6692eefbd60a17d147/2048x1536.webp",
      "https://www.compass.com/m/3991af8a2a2f76025684530ff44fc5231e6ad765dcc116d2fb60cee1c7445e2e/2048x1536.webp",
      "https://www.compass.com/m/0447fbb097de8b78b5925d8ba1d3a164da833e46b2e98aa5888b98b673ffec25/2048x1536.webp",
      "https://www.compass.com/m/82bdc945fdca259354d0d411cf52bbd72086234213c90daac3e8fd97a38aafac/2048x1536.webp",
      "https://www.compass.com/m/526121853d0fa789a5030538d635d6563770ef3d61935d3d83da5f7944bfff9b/2048x1536.webp",
      "https://www.compass.com/m/63cc5cc3be3cbc42b9bce8a70f97c719a727bc7ef7283bc6fdcd23124e25768b/2048x1536.webp",
      "https://www.compass.com/m/e3dcde1a5a8d09b72e1c0bdb464e5a44599dca06136b060c126f04e7662d76ad/2048x1536.webp",
      "https://www.compass.com/m/8f284e285a142e4c4b28af8d22d482d01b379059347424f5f14c32c6b96aeae8/2048x1536.webp",
      "https://www.compass.com/m/5f12932625cef23efe2c89ab9cd74e5252d71684022fa79ad4012b763d9f5d18/2048x1536.webp",
      "https://www.compass.com/m/89768befa211a33d285585bbd2807c5be52a4e447951db011f1dadd427472d68/2048x1536.webp",
      "https://www.compass.com/m/716779e16d3adbf37933826c5ce4e5722f4b2b600a49c13d55dc1f83b778695d/2048x1536.webp",
      "https://www.compass.com/m/e1648110fcd4e5c485480c0616836deb19aa5e72a665c212f150299499a10f36/2048x1536.webp",
      "https://www.compass.com/m/c382078c5a168f654f2f955a4e5a2d97b19158e45ff41869103593f401872e6d/2048x1536.webp",
      "https://www.compass.com/m/8d89e8ff7741f68cb42cd0e2a5c8e255a4625cf3ffd37dcc08d45f5b11e13180/2048x1536.webp",
      "https://www.compass.com/m/7089f0a77221db27e7fb549824a85fd9c848006af447c043755981aba8344ce8/2048x1536.webp",
      "https://www.compass.com/m/f5a120dd7e7f97d37d32507035831045d98a2fc454f13ccc62d13d3b750e3710/2048x1536.webp",
      "https://www.compass.com/m/3c2d6b6380d7aa61bbd8911fb9bec921d95ac5c578f032fe2af74caed684929a/2048x1536.webp",
      "https://www.compass.com/m/5c381a7aa52a2f03179df79bdeef88468a122aa81a1de9ad97878bf9577d1cd4/2048x1536.webp",
      "https://www.compass.com/m/e1746db6ba6dd8a2906fdd006183eeb1ab81e06fb94bce827c8471d9fef0bfac/2048x1536.webp",
      "https://www.compass.com/m/39bc06ae16b2a3a1310996cc1d7c214176174bc32a446a3f68dde910fb55caf4/2048x1536.webp",
      "https://www.compass.com/m/9674c2b7e7199a67331a115b9e8705198a4151781a520e381c69b66ac60e4d99/2048x1536.webp",
      "https://www.compass.com/m/be6850fc78ff3e495bfdd779cddd7d7b38d8adf6f4e36176746b260b088059e3/2048x1536.webp",
      "https://www.compass.com/m/f94209d21ac60808777c27681d2e2a16a4a18ebdbcb5e28744dc8046eebc3e72/2048x1536.webp",
      "https://www.compass.com/m/4d4ce06c3b1c679d96893cb8e70145e69a3a083dcd1da0a3f73a334ef75778a6/2048x1536.webp",
      "https://www.compass.com/m/d99745c365ac4977e358eece17babdd9ff094757c79dd31237cfaeaa20911a3b/2048x1536.webp",
      "https://www.compass.com/m/ca05b5e8995aa2bb2c1838b9d436072265983551993b0ad7223337c7de3e1c1f/2048x1536.webp",
      "https://www.compass.com/m/78859790ef46f208192a51835ab4d787b7e8e6971c98092f200f93b28dc20402/2048x1536.webp",
      "https://www.compass.com/m/52dbdcdd32c9ba3b8c19963c7fe8fd8514cc798efe910bc1a70a2a55e64e4834/2048x1536.webp",
      "https://www.compass.com/m/e44ab88e3e84f810277b4693c591f6460c44d4348020fcd096766ba15562d1f0/2048x1536.webp",
    ],
    firstSeen: "2026-11-10T16:14:48.076Z",
    contentUpdated: "2026-12-04T16:43:24.140Z",
    lastVerified: listingsSyncedAt,
  },
  {
    address: "261 Towes Ln",
    city: "Clarksville, TN 37043 | MLS #3626290",
    price: 384900,
    beds: 4,
    baths: 3,
    sqft: 2174,
    status: "Active",
    compassUrl: "https://www.compass.com/homedetails/261-Towes-Ln-Clarksville-TN-37043/T6VNV_pid/",
    imageUrl: "https://www.compass.com/m/63ac5f4be9ffc93985466d32b00f57e460f38f60eb0afe6617deffb8f44f3eae/2048x1536.webp",
    photoUrls: [
      "https://www.compass.com/m/63ac5f4be9ffc93985466d32b00f57e460f38f60eb0afe6617deffb8f44f3eae/2048x1536.webp",
      "https://www.compass.com/m/6ce638376d3ee897e249bc635056b908ac74ed461dbae5e083ff201b7e9ae164/2048x1536.webp",
      "https://www.compass.com/m/ffae090354779eb3cae30ee5c3349a6beb2ac399e9dbebbbc0ca79330fc8a270/2048x1536.webp",
      "https://www.compass.com/m/75518b116fa0b7c5a2b1c30d62dc5131b5c2ea13a05130ed4d1168edf0de0189/2048x1536.webp",
      "https://www.compass.com/m/cad70415fd91be767c37e4fa7271263f08d9c2c2f39269ccf9d1d6756d55af84/2048x1536.webp",
      "https://www.compass.com/m/92452dc6a7909201c7c31c2c2c6981b1a4e5a16b753e3e2be0687ce9f5971db8/2048x1536.webp",
      "https://www.compass.com/m/6ef01fd0e606c8c2a3b953f10978c723ca7e389e18e06b2ed332c277c5f8d6cf/2048x1536.webp",
      "https://www.compass.com/m/ec62d61bc10ded0ec1457b92f87cad94240575a68ae68da3ef0541a633bd9b3e/2048x1536.webp",
      "https://www.compass.com/m/a1b04997eaf6b5156ae72edc9ad4466e4f0e309c3a52ef88b7e2209801d68bdb/2048x1536.webp",
      "https://www.compass.com/m/1249500fad23331c5db28c2fb649c394712e3b762b069242897513c389d7827d/2048x1536.webp",
      "https://www.compass.com/m/17ed84939815d84e069ae4f2ca3763aca3472df70e25ec6da2d3df3e04ddd749/2048x1536.webp",
      "https://www.compass.com/m/a1c7834a419bacf2d018f8cb6ed010b21b71d7180b79c67b496ef1070610683f/2048x1536.webp",
      "https://www.compass.com/m/9888e26cf911a376c5b2e785318365eebae0866c9560419bb28de05aa36e61cc/2048x1536.webp",
      "https://www.compass.com/m/bd0538a3cb19416aa946dd071b176d560378735b1061399e99c2e7b8ddac7098/2048x1536.webp",
      "https://www.compass.com/m/3d7809dcceb8aabab4308540ac7f69e711b3560ac02b4916dbf2b1ad4f64a3a5/2048x1536.webp",
      "https://www.compass.com/m/caa75c2daa52c2af63810ca66ae6879a430e514b40dcae6512b79ae162695310/2048x1536.webp",
      "https://www.compass.com/m/afd89671a6eea945d0a0ed27af1499b5a5629f178a37beb5b6389ddec34b2d6f/2048x1536.webp",
      "https://www.compass.com/m/1e1ea7cd7df9898bef3166a89b0d51906e68d9bd6b6823a267bc46e2aafc0772/2048x1536.webp",
      "https://www.compass.com/m/f049b9d5342859e883d412ad3762fee91af91cb9d2176dceab0e68323a8229a0/2048x1536.webp",
      "https://www.compass.com/m/aa806334b6ff8b5d0a1e85547a008a1669dbff5126f9e232224f0734da28b67f/2048x1536.webp",
      "https://www.compass.com/m/d33ef94e4446d7a808a19020961c4bc5deb275db8c209a29323d118dc6f3d988/2048x1536.webp",
      "https://www.compass.com/m/5043eb4551f73c981a3dbda8790747fb19857bf32bf4959e0ec2709c957a7afd/2048x1536.webp",
      "https://www.compass.com/m/e506c137bec301338d5e1845aaad358d11c32d534c23a75fbd0942926a04623d/2048x1536.webp",
      "https://www.compass.com/m/7ab15249aae0484675927a7fe71f34d79e6bafef95059e5e0bec69ef76a545eb/2048x1536.webp",
      "https://www.compass.com/m/f7b34cc1efbc2a7905c70f582386543b1c028bbfbe76156389075eb4eaff118d/2048x1536.webp",
      "https://www.compass.com/m/af12346e95d712777ee2a8cdd9f3ae56c355159a840443cf9c226d51a8d24b3c/2048x1536.webp",
      "https://www.compass.com/m/79aa503ac293c266c7476fe90bf83197dd1fee500b28407086c6637ecdf30686/2048x1536.webp",
    ],
    firstSeen: "2026-10-24T00:01:19.367Z",
    contentUpdated: "2026-12-04T16:43:24.140Z",
    lastVerified: listingsSyncedAt,
  },
  {
    address: "3814 Plantation Dr",
    city: "Hermitage, TN 37076 | MLS #3319960",
    price: 369900,
    beds: 3,
    baths: 1,
    sqft: 1325,
    status: "Active",
    compassUrl: "https://www.compass.com/homedetails/3814-Plantation-Dr-Hermitage-TN-37076/TFS3S_pid/",
    imageUrl: "https://www.compass.com/m/6639cc5243226d377992b3c778d4794a2f72457c3b18b67263cd98c6a21838fa/2048x1536.webp",
    photoUrls: [
      "https://www.compass.com/m/6639cc5243226d377992b3c778d4794a2f72457c3b18b67263cd98c6a21838fa/2048x1536.webp",
      "https://www.compass.com/m/959fac65a0e7c313f8d9ab894a6d751e5176905a1ea71b89edc965d25d97a7b2/2048x1536.webp",
      "https://www.compass.com/m/d31490339f1efad52d4a1f0ccab0a881e8959f7102aa84b7a570e3d53354fefd/2048x1536.webp",
      "https://www.compass.com/m/483e88d69d44316d10788ed5cc5c177ce810350e5d5eff0792c736d2e25311e7/2048x1536.webp",
      "https://www.compass.com/m/151e15533f9a7e4c1d547a20d4eed88ae283a2992654b826e1241e1dd7fadff0/2048x1536.webp",
      "https://www.compass.com/m/88a93036d0d4841418c0d820a9eba4718a8de4193533e1af6694b04b6a00abbe/2048x1536.webp",
      "https://www.compass.com/m/7404aab7cbe344c4b531f175e6f5f5e2b5eab86f3fabe7920fee5fa7d4157b09/2048x1536.webp",
      "https://www.compass.com/m/1f0f8b14ba8043fa10c6d3f294515cea100b357b948be90da01d71c17697e62b/2048x1536.webp",
      "https://www.compass.com/m/7f1051db3a26c9137d8be9726e215080b3edd82a197bc854d7704f8a8dc869d6/2048x1536.webp",
      "https://www.compass.com/m/38c4348a5db79e5e4ab6c405d85da858a01cce46dc9b52a85ff1c1230d270282/2048x1536.webp",
      "https://www.compass.com/m/ebd94e26e42d3aec2a26ac1dd038210f96eda65cdc5ce2b4017c7fe4495f0dc7/2048x1536.webp",
      "https://www.compass.com/m/56c48febb477d1759805d7b2a6c3d6da23d3c70f408774f6dd80d6f99fce57f9/2048x1536.webp",
      "https://www.compass.com/m/ff46706453f608b71daed728114dd1f5dc6da12c71fe67ec463d774962f2e235/2048x1536.webp",
      "https://www.compass.com/m/4bc6c53877e3d454462364caa8640f85674502e5f1fbdc05cb5675459ac70a6a/2048x1536.webp",
      "https://www.compass.com/m/2cc811585396a169c0b2d2b93be35e82559b5844ef12723346e08e255812f5a8/2048x1536.webp",
      "https://www.compass.com/m/a0daf7ff6bada1333bf8061cbb7886ce2972177c5a973ddbc610a7c91ef64462/2048x1536.webp",
      "https://www.compass.com/m/af661a6d58270768f89bc1fa5649de1c7ef2f288355ac8284e034f41c179952a/2048x1536.webp",
      "https://www.compass.com/m/cef4c85df05095e5209300b48d6f89676c0e3d02a4025c7a379f01997ada834f/2048x1536.webp",
      "https://www.compass.com/m/4b66d82734d689fe44883b315498280a9478958557773ec33cc18e1ac35d1be6/2048x1536.webp",
      "https://www.compass.com/m/0f8dc19a3e71000834b1d1b0920f1c6dcab9f4662f061deace414cade449e86a/2048x1536.webp",
      "https://www.compass.com/m/9ddb34299723e2d0dd6d7d29fa2be2f33b19c83bd8394b9329f9609433c990c9/2048x1536.webp",
      "https://www.compass.com/m/473c394d08328f8e4352c875082eadd43309f9507bb44eb608b7303f7d9c60d8/2048x1536.webp",
      "https://www.compass.com/m/7e430f314ede23cc9559902ac632fe2a5f013cc26a8cf5bbc7878b5d41e4a973/2048x1536.webp",
      "https://www.compass.com/m/9e17222e0244498cf563e8260d1ac47a4840db405c22d562677d2bd5ace14e8a/2048x1536.webp",
    ],
    firstSeen: "2026-12-03T09:56:59.651Z",
    lastVerified: listingsSyncedAt,
  },
  {
    address: "4874 Sparta Pike",
    city: "Watertown, TN 37184",
    price: 314500,
    beds: 3,
    baths: 1,
    sqft: 1248,
    status: "Active Under Contract",
    compassUrl: "https://www.compass.com/homedetails/4874-Sparta-Pike-Watertown-TN-37184/TMU6R_pid/",
    imageUrl: "https://www.compass.com/m/9271db1e1cbdb146eb498cd63a192c09a438f39c3b9627023b0cbda6f044a677/2048x1536.webp",
    photoUrls: [
      "https://www.compass.com/m/9271db1e1cbdb146eb498cd63a192c09a438f39c3b9627023b0cbda6f044a677/2048x1536.webp",
      "https://www.compass.com/m/a8e4b685ce65c4a5378c69c15f06f261bb00c6ab62c8fc4920fdaa165b4d899c/2048x1536.webp",
      "https://www.compass.com/m/adcd70894176b18d55a4fece7454bce66648160a6f33bbba326ef4a66ffb43d7/2048x1536.webp",
      "https://www.compass.com/m/3358ea07e531f42187cdf29772bf421513e492dd501961e1b29f8420a2f86af1/2048x1536.webp",
      "https://www.compass.com/m/f3e43962bc6518daa46f28f2bc171eb86c51c30e417a1404062026e8cefc1879/2048x1536.webp",
      "https://www.compass.com/m/3843a5ddb5422481b11180e46ddf22b9e46985667557999d0b297b519d4e7ef2/2048x1536.webp",
      "https://www.compass.com/m/4069875769e3f50d807af90a4b4db6023c21bbded26ea267b01f3dcad6ad7779/2048x1536.webp",
      "https://www.compass.com/m/0ec455a93486f12bb5f99eac457ff875370d3f43adc9728f57cb00cfaed5c561/2048x1536.webp",
      "https://www.compass.com/m/e429c1ae5d9f68b61d045559caa8c5dbd01f02abc778cece50976f3eb52aceb4/2048x1536.webp",
      "https://www.compass.com/m/0b3a74787ddcfc5156a0558e312d0afaad31f663060af4db7b34e3ca0fb503e1/2048x1536.webp",
      "https://www.compass.com/m/6a3313076971c74c8b968cb15b32df5fba653bc1df6c7444286a48da9eb1c54d/2048x1536.webp",
      "https://www.compass.com/m/59654c05e24c32bd46d825080cf5eb31dc5c97f8e1a1090ad90cb95e4d91a1b2/2048x1536.webp",
      "https://www.compass.com/m/657a64ed12eaf3062aea5b7c97d9c7be33e295c0b98bb8735d52606f0434a127/2048x1536.webp",
      "https://www.compass.com/m/cee5c0ac1d4ee67e049de0c8e2a5879e233e78f382d8fae1048b50fc303b24b2/2048x1536.webp",
      "https://www.compass.com/m/ea0ee63282539a2255b8f4441a144b4b1c550ab1d3a2e80eca5f9290ecdba8f9/2048x1536.webp",
      "https://www.compass.com/m/86840aedf975aa1e46fe69566280bcf19af38c57fa50f591d35706c17182c062/2048x1536.webp",
      "https://www.compass.com/m/7ff0bd97e3340bb047cbb0875c1a6b8be5f89e971107887638ead8892d0e00f0/2048x1536.webp",
      "https://www.compass.com/m/8ba3628a0e1517887b2e925104874769bec17f0d86f11cd9f2aba26016a5a1d1/2048x1536.webp",
      "https://www.compass.com/m/4b52b0c639f2a2314fceaf327b15bd14abca3d7db647dc77214142ec031de96a/2048x1536.webp",
      "https://www.compass.com/m/160e4ce18dfaf43d2c23d40a1fba181cb5c39775839045d72d623d340b92f0df/2048x1536.webp",
      "https://www.compass.com/m/a814d891784aabb2a371331add475a3ee4913bfd491a49a2027596efc8e4c50b/2048x1536.webp",
      "https://www.compass.com/m/862ead31cf641d746a68e7aa669acbe48010d63a3005afbc67a9b63db43e6866/2048x1536.webp",
      "https://www.compass.com/m/3aedc9a764478723b1ba2b90a29d7d5b1b1d11b58936cf136ac1481a04b31100/2048x1536.webp",
      "https://www.compass.com/m/431350a18c423399c85db91a33041f4b78b84160b8e345f630272a1de404ba0d/2048x1536.webp",
      "https://www.compass.com/m/c0d18fc117a2f8a92c511403cbe512baeface3f48d45ff089519682b6455a400/2048x1536.webp",
      "https://www.compass.com/m/b4f7eb327d63ebd526d2367e7b5bd1c1a1b78ddd2f969409628de106e87a5b5c/2048x1536.webp",
    ],
    firstSeen: "2026-06-24T10:55:44.000Z",
    lastVerified: listingsSyncedAt,
  },
  {
    address: "316 7th Ave",
    city: "Columbia, TN 38401 | MLS #3527081",
    price: 274900,
    beds: 2,
    baths: 2,
    sqft: 1053,
    status: "Active",
    compassUrl: "https://www.compass.com/homedetails/316-7th-Ave-Columbia-TN-38401/SQ46B_pid/",
    imageUrl: "https://www.compass.com/m/4f489e005c9f2045d6bbcce5471fc3b26542e22acea65390028536c64024397d/2048x1536.webp",
    photoUrls: [
      "https://www.compass.com/m/4f489e005c9f2045d6bbcce5471fc3b26542e22acea65390028536c64024397d/2048x1536.webp",
      "https://www.compass.com/m/ba80f07f5a921f0eda1c2f3360e15e660536affdcfed368b37ec793d38121979/2048x1536.webp",
      "https://www.compass.com/m/71c2f1979cbf3f0375bc81a9759ce2ad98b959415cd39d5e6ad1cb817910cb76/2048x1536.webp",
      "https://www.compass.com/m/1bc0971cfe364051f8d9b689a13b5d18b3df6919bce7dea0a02632647927872d/2048x1536.webp",
      "https://www.compass.com/m/902e4d4bc55507e53e87e916fe538f192915f38e9c25c6455949d6a070964ec0/2048x1536.webp",
      "https://www.compass.com/m/00ec531b8bdda985487a29260bb3facab9257efe3e9d5211e325aca0c3b34dd8/2048x1536.webp",
      "https://www.compass.com/m/9417596a18baf9d46ae932faaf1f3e0df057529a17d7c9babd4a8f443aaeba4d/2048x1536.webp",
      "https://www.compass.com/m/9262e64188b0c0e174ec664c03fc6263c0ba061b7564e9c4e6d512e8f9d0c0be/2048x1536.webp",
      "https://www.compass.com/m/ce647365a0674007794421ae51226ca3d39442daa9553d9c5415e009f41a5519/2048x1536.webp",
      "https://www.compass.com/m/ca61ac6a15046720d543106e55ff8788a7ab26b880506c9fc01e500e9ac1981b/2048x1536.webp",
      "https://www.compass.com/m/9bb1f5c401eeb911f53e8ab176ca2f15e217e352dd5ca4b27938468aba7d73c5/2048x1536.webp",
      "https://www.compass.com/m/1f3acc21782a900bc96eb0e7600a66e3874c9eb17e93edcc7f5d0f3df1507ff3/2048x1536.webp",
      "https://www.compass.com/m/589f8c31743a22fd7c571d3eb9e6ae5a26609fe7573e90ef025fe67e8b0b5e27/2048x1536.webp",
      "https://www.compass.com/m/521cbb339d607ce61bf3fb90ddcfa305f8ec5a0b5f4a6c4f0d9f00824a2a4ac5/2048x1536.webp",
      "https://www.compass.com/m/9865a893bbd076ebeded1e06e6444bbba73b7e9310d359c9a3242b556c3bec98/2048x1536.webp",
      "https://www.compass.com/m/f0b0ccd888f90723e07ed3d06711e6d612c4daeb57137ebb119b6e47c8a3af6f/2048x1536.webp",
      "https://www.compass.com/m/43d9b5220329f1d4ced84711e50c67efb8f3f67b796f5202c886d975b0a255e0/2048x1536.webp",
      "https://www.compass.com/m/de15010f18b17fcd62ff1de04eef458761a711c75a93fd9202384ef1d9052024/2048x1536.webp",
      "https://www.compass.com/m/25366a8bfaee0a05cfe8197f970f8becf810b3c6eefefadccd9bf7ec9a52fb23/2048x1536.webp",
      "https://www.compass.com/m/dce89e970e3b31c017d60b760d513d1dbec5abf95e5180728571b7aed33150d7/2048x1536.webp",
      "https://www.compass.com/m/5e00a9135c303e94f93e7e43c7b4304b175f40aaaec93dbd0b43309de14e0470/2048x1536.webp",
      "https://www.compass.com/m/de2ec16d742c55e677989a99a10c95e3d8152a86f0f524649e06e8d88ceb9259/2048x1536.webp",
      "https://www.compass.com/m/239192d807b8a226c30c74e6ef19c61d2a08884582e0d217364aab26644f9e19/2048x1536.webp",
      "https://www.compass.com/m/b6494840bb99694f633c597cc0d9c807aa58dfeb7a2433c6df746ff4626326a5/2048x1536.webp",
      "https://www.compass.com/m/3b845bc5674ac33dcf783e801dfedaf63e82955bf0a927c4196c0b9ebb316b54/2048x1536.webp",
      "https://www.compass.com/m/a8adb9fff25b7acb44e5c380c958d8e804ccf951945382709a1d98bb4bb9fdb1/2048x1536.webp",
    ],
    firstSeen: "2026-08-28T20:03:33.000Z",
    contentUpdated: "2026-11-14T14:53:19.169Z",
    lastVerified: listingsSyncedAt,
  }
];

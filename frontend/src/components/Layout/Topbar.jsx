import { TbBrandMeta } from "react-icons/tb";
import { IoLogoInstagram } from "react-icons/io";
import { RiTwitterXLine } from "react-icons/ri";

const Topbar = () => {
  return (
    <div className="bg-red-600 text-white">
      <div className="container mx-auto flex items-center justify-between py-3 px-4">

        {/* LEFT: Social Icons */}
        <div className="flex items-center space-x-4">
          <a href="#" className="hover:text-gray-300">
            <TbBrandMeta className="h-5 w-5" />
          </a>
          <a href="#" className="hover:text-gray-300">
            <IoLogoInstagram className="h-5 w-5" />
          </a>
          <a href="#" className="hover:text-gray-300">
            <RiTwitterXLine className="h-4 w-4" />
          </a>
        </div>

        {/* CENTER: Message */}
        <div className="hidden md:block text-sm text-center">
          We ship worldwide - Fast and reliable shipping!
        </div>

        {/* RIGHT: Phone */}
        <div className="hidden md:block text-sm">
          <a href="tel:+919876065433" className="hover:text-gray-300">
            +91 98760 65433
          </a>
        </div>

      </div>
    </div>
  );
};

export default Topbar;

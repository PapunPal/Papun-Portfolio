import {
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
  FaYoutube,
} from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

export default function SocialIcon({ platform = '', className = 'h-4 w-4' }) {
  const key = platform.toLowerCase();
  if (key.includes('github')) return <FaGithub className={className} />;
  if (key.includes('linkedin')) return <FaLinkedin className={className} />;
  if (key.includes('facebook')) return <FaFacebook className={className} />;
  if (key === 'x') return <FaXTwitter className={className} />;
  if (key.includes('twitter')) return <FaTwitter className={className} />;
  if (key.includes('instagram')) return <FaInstagram className={className} />;
  if (key.includes('youtube')) return <FaYoutube className={className} />;
  if (key.includes('mail') || key.includes('email')) return <FaEnvelope className={className} />;
  return <FaGlobe className={className} />;
}
